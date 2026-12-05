import { ChildProcessWithoutNullStreams, execFile, spawn } from 'child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, statSync } from 'fs';
import * as os from 'os';
import * as path from 'path';
import { createInterface } from 'readline';
import { COMMAND_TIMEOUT_SEC, resolveInstall } from './config.js';
import { moveFile } from './paths.js';
import { PROFILE } from './profile.js';

/** A MaterialCraft tool call the engine rejected (unknown command, bad parameters, file problems...). */
export class MaterialCraftToolError extends Error {
  constructor(
    public readonly tool: string,
    message: string,
  ) {
    super(`${tool}: ${message}`);
    this.name = 'MaterialCraftToolError';
  }
}

/** Parameter keys that name a file or folder. */
const PATH_KEY = /^(path|paths|file|dir|folder|data_path|template|source|target|input|output|out|image|mesh)(_?path)?$/i;

function isAbsoluteAny(p: string): boolean {
  return path.isAbsolute(p) || /^[A-Za-z]:[\\/]/.test(p);
}

let running = 0;
/** Engine sessions still open (index.ts waits for them before exiting). */
export function pendingRuns(): number {
  return running;
}

export function requireCli(): string {
  const install = resolveInstall();
  if (!install.cli) {
    throw new Error(
      `materialcraft-cli not found (looked in ${install.searched.slice(0, 6).join(', ')} and PATH). Install MaterialCraft ` +
        `(${PROFILE.releases}) or set MATERIALCRAFT_DIR / MATERIALCRAFT_CLI.`,
    );
  }
  return install.cli;
}

export interface ContentItem {
  type: string;
  text?: string;
  data?: string;
  mimeType?: string;
}

export interface ToolOutput {
  /** The tool's JSON result (structuredContent, or the parsed text). */
  value: any;
  content: ContentItem[];
}

interface RpcResponse {
  result?: { content?: ContentItem[]; structuredContent?: Record<string, any>; isError?: boolean };
  error?: { message: string };
}

interface Pending {
  resolve: (v: RpcResponse) => void;
  reject: (e: Error) => void;
  timer: NodeJS.Timeout;
}

/**
 * One MaterialCraft engine: `materialcraft-cli mcp` over stdio, headless, confined to the session's own temporary folder (its only
 * read and write root). The files a call reads are copied into that folder first and the files it writes are written
 * there, then moved to the path that was asked for when the call succeeds, so the engine never touches anything else.
 * Calls are sent one at a time. The folder is removed when the session closes.
 */
export class MaterialCraftSession {
  private proc: ChildProcessWithoutNullStreams;
  private nextId = 1;
  private pending = new Map<number, Pending>();
  private stderr = '';
  private closed = false;
  readonly workDir: string;
  private queue: Promise<unknown> = Promise.resolve();

  private staged = new Map<string, string>();
  /** Whether a save or export command may replace a file that already exists (set from the tool's `overwrite`). */
  overwrite = false;
  /** Files this session wrote: later saves in the same job may replace them. */
  private created = new Set<string>();
  private written = new Map<string, string>();
  private stageCount = 0;

  private constructor(cli: string, extra: string[]) {
    this.workDir = realpathSync.native(mkdtempSync(path.join(os.tmpdir(), 'mtmcp-')));
    this.proc = spawn(cli, [...PROFILE.mcpArgs(this.workDir), ...extra], { cwd: this.workDir, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
    running++;
    this.proc.stderr.setEncoding('utf-8');
    this.proc.stderr.on('data', (d: string) => {
      this.stderr = (this.stderr + d).slice(-4000);
    });
    createInterface({ input: this.proc.stdout }).on('line', (line) => this.onLine(line));
    this.proc.on('error', (e) => this.failAll(e));
    this.proc.on('exit', (code) => this.failAll(new Error(`MaterialCraft engine exited (code ${code}). ${this.stderr.trim()}`.trim())));
  }

  /** A new engine session; `extra` are more `materialcraft-cli mcp` arguments (e.g. a document to start from). */
  static async open(extra: string[] = []): Promise<MaterialCraftSession> {
    const s = new MaterialCraftSession(requireCli(), extra);
    try {
      await s.rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'materialcraft-mcp-server', version: '1' } });
      s.send({ jsonrpc: '2.0', method: 'notifications/initialized' });
    } catch (e) {
      s.close();
      throw e;
    }
    return s;
  }

  private send(msg: unknown): void {
    this.proc.stdin.write(JSON.stringify(msg) + '\n');
  }

  private onLine(line: string): void {
    let msg: { id?: number } & RpcResponse;
    try {
      msg = JSON.parse(line);
    } catch {
      return;
    }
    if (typeof msg.id !== 'number') return;
    const p = this.pending.get(msg.id);
    if (!p) return;
    this.pending.delete(msg.id);
    clearTimeout(p.timer);
    p.resolve(msg);
  }

  private failAll(e: Error): void {
    for (const p of this.pending.values()) {
      clearTimeout(p.timer);
      p.reject(e);
    }
    this.pending.clear();
    this.finish();
  }

  private finish(): void {
    if (this.closed) return;
    this.closed = true;
    running--;
    try {
      rmSync(this.workDir, { recursive: true, force: true });
    } catch {
      // still locked: the OS temp cleanup takes it later
    }
  }

  private rpc(method: string, params: unknown, timeoutSec = COMMAND_TIMEOUT_SEC): Promise<RpcResponse> {
    const run = () =>
      new Promise<RpcResponse>((resolve, reject) => {
        if (this.closed) return reject(new Error('MaterialCraft engine is closed.'));
        const id = this.nextId++;
        const timer = setTimeout(() => {
          this.pending.delete(id);
          reject(new Error(`MaterialCraft engine timed out after ${timeoutSec} s (${method}).`));
        }, timeoutSec * 1000);
        this.pending.set(id, { resolve, reject, timer });
        this.send({ jsonrpc: '2.0', id, method, params });
      });
    const next = this.queue.then(run, run);
    this.queue = next.catch(() => undefined);
    return next;
  }

  private inside(p: string): boolean {
    const rel = path.relative(this.workDir, path.resolve(p));
    return !!rel && !rel.startsWith('..') && !path.isAbsolute(rel);
  }

  /** How a staged file is named to the engine: absolute, or relative to the root for engines that want that. */
  private enginePath(p: string): string {
    return PROFILE.relativePaths ? path.relative(this.workDir, p).replace(/\\/g, '/') : p.replace(/\\/g, '/');
  }

  /** A file or folder the engine should read: copied into the session folder once. */
  input(p: string): string {
    const real = path.resolve(p);
    let copy = this.staged.get(real);
    if (!copy) {
      const dir = path.join(this.workDir, 'in', String(++this.stageCount));
      mkdirSync(dir, { recursive: true });
      copy = path.join(dir, path.basename(real));
      cpSync(real, copy, { recursive: statSync(real).isDirectory() });
      // files a model or package refers to (buffers, textures, resources/) sit next to it: bring the folder's siblings along
      if (PROFILE.siblings?.test(real)) {
        for (const e of readdirSync(path.dirname(real))) {
          const from = path.join(path.dirname(real), e);
          const to = path.join(dir, e);
          if (!existsSync(to) && statSync(from).size < 512 * 1024 * 1024) cpSync(from, to, { recursive: true });
        }
      }
      this.staged.set(real, copy);
    }
    return this.enginePath(copy);
  }

  /**
   * Map the absolute file paths in a call's parameters into the session folder: a file read is copied in once; a file
   * written goes to its own staging folder and is moved to the requested path (with any sibling files the engine wrote
   * beside it) when the call succeeds.
   */
  private stage(name: string, params: Record<string, unknown>): { params: Record<string, unknown>; moves: [string, string][] } {
    const moves: [string, string][] = [];
    const writes = PROFILE.writes.test(name);
    const out: Record<string, unknown> = { ...params };
    for (const [k, v] of Object.entries(params)) {
      if (typeof v !== 'string' || !PATH_KEY.test(k) || !isAbsoluteAny(v) || this.inside(v)) continue;
      const real = path.resolve(v);
      if (writes && existsSync(real) && !this.overwrite && !this.created.has(real)) throw new Error(`${v} already exists. Pass overwrite: true to replace it.`);
      if (writes || !existsSync(real)) {
        const dir = path.join(this.workDir, 'out', String(++this.stageCount));
        mkdirSync(dir, { recursive: true });
        const tmp = path.join(dir, path.basename(real));
        moves.push([tmp, real]);
        out[k] = this.enginePath(tmp);
      } else if (statSync(real).isDirectory()) throw new Error(`${v} is a folder; engine commands take files.`);
      else out[k] = this.input(real);
    }
    return { params: out, moves };
  }

  private commit(moves: [string, string][]): void {
    for (const [tmp, dst] of moves) {
      const dir = path.dirname(tmp);
      if (!existsSync(dir)) continue;
      mkdirSync(path.dirname(dst), { recursive: true });
      for (const entry of readdirSync(dir)) {
        const from = path.join(dir, entry);
        const to = entry === path.basename(tmp) ? dst : path.join(path.dirname(dst), entry);
        // the requested file replaces (callers checked overwrite); extra files never replace anything
        if (to !== dst && existsSync(to)) continue;
        if (statSync(from).isDirectory()) {
          cpSync(from, to, { recursive: true });
          rmSync(from, { recursive: true, force: true });
        } else moveFile(from, to);
      }
      this.created.add(dst);
      this.written.set(tmp.replace(/\\/g, '/'), dst);
      this.written.set(this.enginePath(tmp), dst);
      // a later read of this path must see the new file, not an older copy
      this.staged.delete(dst);
    }
  }

  private discard(moves: [string, string][]): void {
    for (const [tmp] of moves) rmSync(path.dirname(tmp), { recursive: true, force: true });
  }

  /** Paths in a result as the user gave them, not as staged in the session folder. */
  private unstage(v: unknown): any {
    if (typeof v === 'string') {
      const norm = v.replace(/\\/g, '/');
      const w = this.written.get(norm);
      if (w) return w;
      for (const [real, copy] of this.staged) if (norm === copy.replace(/\\/g, '/') || norm === this.enginePath(copy)) return real;
      if (!v.includes(path.basename(this.workDir)) && !/^(out|in)\/\d+\//.test(norm)) return v;
      const m = /(?:^|[\\/])(?:out|in)[\\/]\d+[\\/](.+)$/.exec(v);
      return m ? m[1] : v;
    }
    if (Array.isArray(v)) return v.map((x) => this.unstage(x));
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, this.unstage(x)]));
    return v;
  }

  /** Call one of the engine's MCP tools, with its file paths staged. */
  async call(tool: string, args: Record<string, unknown> = {}): Promise<ToolOutput> {
    // a command tool's file paths are inside its params; the other tools take them directly
    const inner = tool === PROFILE.commandTool && args['params'] && typeof args['params'] === 'object';
    const st = inner
      ? this.stage(String(args[PROFILE.commandKey] ?? ''), args['params'] as Record<string, unknown>)
      : this.stage(tool, args);
    const sent = inner ? { ...args, params: st.params } : st.params;
    let out: ToolOutput;
    try {
      out = await this.callRaw(tool, sent);
    } catch (e) {
      this.discard(st.moves);
      throw e;
    }
    this.commit(st.moves);
    return { ...out, value: this.unstage(out.value) };
  }

  private async callRaw(tool: string, args: Record<string, unknown>): Promise<ToolOutput> {
    const r = await this.rpc('tools/call', { name: tool, arguments: args });
    if (r.error) throw new MaterialCraftToolError(tool, r.error.message);
    const result = r.result ?? {};
    const content = result.content ?? [];
    const text = content
      .filter((c) => c.type === 'text')
      .map((c) => c.text ?? '')
      .join('\n')
      .trim();
    if (result.isError) throw new MaterialCraftToolError(tool, text || 'failed');
    let value: any = result.structuredContent;
    if (value === undefined && text) {
      try {
        value = JSON.parse(text);
      } catch {
        value = { text };
      }
    }
    return { value: value ?? null, content };
  }

  /** The JSON result only. */
  async json<T = any>(tool: string, args: Record<string, unknown> = {}): Promise<T> {
    return (await this.call(tool, args)).value as T;
  }

  /** Run one engine command (see the catalog) and return its JSON result. */
  async cmd<T = any>(id: string, params: Record<string, unknown> = {}): Promise<T> {
    try {
      const v = await this.json(PROFILE.commandTool, { [PROFILE.commandKey]: id, params });
      return (PROFILE.unwrap ? PROFILE.unwrap(v) : v) as T;
    } catch (e) {
      if (e instanceof MaterialCraftToolError) throw new MaterialCraftToolError(id, e.message.replace(new RegExp(`^${PROFILE.commandTool}: `), ''));
      throw e;
    }
  }

  /** The first image of a tool result (a render or screenshot). */
  async image(tool: string, args: Record<string, unknown> = {}): Promise<{ data: string; mimeType: string; value: any } | undefined> {
    const r = await this.call(tool, args);
    const img = r.content.find((c) => c.type === 'image');
    return img?.data ? { data: img.data, mimeType: img.mimeType ?? 'image/png', value: r.value } : undefined;
  }

  close(): void {
    if (this.closed) return;
    try {
      this.proc.stdin.end();
    } catch {
      // already gone
    }
    const p = this.proc;
    setTimeout(() => {
      if (p.exitCode === null) p.kill();
    }, 2000).unref();
    this.finish();
  }
}

/** Open a session, run fn, always close. */
export async function withSession<T>(fn: (s: MaterialCraftSession) => Promise<T>, extra: string[] = []): Promise<T> {
  const s = await MaterialCraftSession.open(extra);
  try {
    return await fn(s);
  } finally {
    s.close();
  }
}

/** One-shot CLI call (--version, commands, snapshots...): stdout as text. */
export function runCli(args: string[], timeoutSec = 600): Promise<string> {
  const cli = requireCli();
  return new Promise((resolve, reject) => {
    const cwd = mkdtempSync(path.join(os.tmpdir(), 'mtmcp-'));
    execFile(
      cli,
      args,
      { cwd, windowsHide: true, timeout: timeoutSec * 1000, maxBuffer: 64 * 1024 * 1024, encoding: 'utf-8' },
      (err, stdout, stderr) => {
        try {
          rmSync(cwd, { recursive: true, force: true });
        } catch {
          // ignore
        }
        if (err) reject(new Error(`materialcraft-cli ${args[0]}: ${(stderr || stdout || err.message).toString().trim()}`));
        else resolve(stdout);
      },
    );
  });
}
