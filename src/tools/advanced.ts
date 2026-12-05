import { execFile, spawn } from 'child_process';
import { mkdirSync } from 'fs';
import * as path from 'path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { COMMAND_TIMEOUT_SEC, connectorDir, resolveInstall } from '../config.js';
import { MaterialCraftSession, runCli, withSession } from '../engine.js';
import { PROFILE } from '../profile.js';
import { READ, collectInputs, errorResult, needDir, withPreview, json } from './common.js';
import { SPEC } from './spec.js';

function appRunning(): Promise<boolean> {
  return new Promise((resolve) => {
    if (process.platform === 'win32') {
      execFile('tasklist', ['/FI', 'IMAGENAME eq materialcraft.exe', '/NH'], { windowsHide: true }, (err, out) => resolve(!err && /materialcraft\.exe/i.test(out)));
    } else {
      // exact process name: never matches our own materialcraft-cli engines
      execFile('pgrep', ['-xi', 'materialcraft'], (err, out) => resolve(!err && out.trim().length > 0));
    }
  });
}

/** Replace "$steps[N].path.to[0]" with a value returned by step N (0-based), e.g. "$steps[0].id". */
export function substitute(value: unknown, steps: unknown[] = []): unknown {
  if (typeof value === 'string') {
    const st = /^\$steps\[(\d+)\]((?:\.[A-Za-z_]\w*|\[\d+\])*)$/.exec(value);
    if (st) {
      let cur: unknown = steps[Number(st[1])];
      for (const part of st[2].match(/\.[A-Za-z_]\w*|\[\d+\]/g) ?? []) {
        const key = part.startsWith('.') ? part.slice(1) : Number(part.slice(1, -1));
        cur = cur && typeof cur === 'object' ? (cur as Record<string | number, unknown>)[key] : undefined;
      }
      if (cur === undefined) throw new Error(`${value} is not available (step results so far: ${steps.length}).`);
      return cur;
    }
    return value;
  }
  if (Array.isArray(value)) return value.map((v) => substitute(v, steps));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, substitute(v, steps)]));
  return value;
}

export function registerAdvancedTools(server: McpServer): void {
  server.registerTool(
    'list_materialcraft_catalog',
    {
      title: SPEC.catalogTitle,
      description: SPEC.catalogDescription,
      inputSchema: {
        kind: z.enum(SPEC.catalogKinds),
        filter: z.string().optional().describe('Case-insensitive text to match (id, label, name or description).'),
      },
      annotations: READ,
    },
    async (args) => {
      try {
        return json({ success: true, kind: args.kind, ...(await SPEC.catalog(args.kind, (args.filter ?? '').toLowerCase())) });
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'run_materialcraft_commands',
    {
      title: 'Run MaterialCraft engine commands',
      description: SPEC.runDescription,
      inputSchema: {
        steps: z.array(z.object({ id: z.string(), params: z.record(z.string(), z.any()).optional() })).max(5000).default([]),
        stop_on_error: z.boolean().default(true),
        open_path: z.string().optional().describe('Absolute file to open first (never saved over; save a copy with formats).'),
        formats: z.array(z.enum(SPEC.formats)).max(SPEC.formats.length).optional().describe('Save the result (needs output_dir or output_path).'),
        name: z.string().default('materialcraft').describe('File name for the outputs, without extension.'),
        output_dir: z.string().optional(),
        output_path: z.string().optional(),
        overwrite: z.boolean().default(false),
        preview: z.boolean().default(true).describe('Return a picture of the result.'),
      },
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false },
    },
    async (args) => {
      try {
        const dir = args.formats?.length ? needDir(args) : undefined;
        const [file] = args.open_path ? collectInputs([args.open_path], undefined, SPEC.opens) : [];
        return await withSession(async (s: MaterialCraftSession) => {
          s.overwrite = args.overwrite;
          if (file) await SPEC.open(s, file);
          else await SPEC.start(s);
          const values: unknown[] = [];
          const results: Record<string, unknown>[] = [];
          let failed = 0;
          for (const step of args.steps) {
            try {
              const params = substitute(step.params ?? {}, values) as Record<string, unknown>;
              const out = SPEC.engineTools.has(step.id) ? await s.json(step.id, params) : await s.cmd(step.id, params);
              values.push(out);
              results.push({ id: step.id, ok: true, result: out });
            } catch (e) {
              failed++;
              values.push(undefined);
              results.push({ id: step.id, ok: false, error: e instanceof Error ? e.message : String(e) });
              if (args.stop_on_error) break;
            }
          }
          let outputs: unknown[] | undefined;
          if (args.formats?.length && !failed) {
            outputs = await SPEC.save(s, { stemSource: path.join(dir!, args.name), name: args.name, suffix: '', output_dir: dir, output_path: args.output_path, overwrite: args.overwrite }, args.formats);
          }
          const img = args.preview ? await SPEC.preview(s).catch(() => undefined) : undefined;
          return withPreview({ success: !failed, completed: results.length - failed, failed_steps: failed, results, ...(outputs ? { outputs } : {}) }, [img], !!failed);
        }, SPEC.sessionArgs?.(file) ?? []);
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'open_in_materialcraft',
    {
      title: 'Open in MaterialCraft',
      description: `Open files in the MaterialCraft desktop app to keep working by hand (${SPEC.opens.map((e) => '.' + e).join(', ')}).`,
      inputSchema: {
        paths: z.array(z.string()).max(20).default([]).describe('Absolute files to open (none: just start the app).'),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async (args) => {
      try {
        const files = args.paths.length ? collectInputs(args.paths, undefined, SPEC.opens) : [];
        const install = resolveInstall();
        if (!install.app) throw new Error('MaterialCraft desktop app not found. Set MATERIALCRAFT_DIR (or MATERIALCRAFT_APP).');
        // run it from this connector's folder: GPU drivers drop log folders into the working directory
        const cwd = connectorDir();
        mkdirSync(cwd, { recursive: true });
        const child = spawn(install.app, files, { cwd, detached: true, stdio: 'ignore', windowsHide: false });
        child.on('error', () => undefined);
        child.unref();
        return json({ success: true, app: install.app, opened: files });
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'get_materialcraft_status',
    {
      title: 'MaterialCraft status',
      description: SPEC.statusDescription,
      inputSchema: {},
      annotations: READ,
    },
    async () => {
      const install = resolveInstall();
      const status: Record<string, unknown> = { ready: !!install.cli, platform: `${install.platform} ${process.arch}`, install_dir: install.dir, cli: install.cli ?? null, app: install.app ?? null };
      try {
        if (!install.cli) throw new Error(`materialcraft-cli not found (searched ${install.searched.length} folders). Install MaterialCraft or set MATERIALCRAFT_DIR / MATERIALCRAFT_CLI.`);
        status['version'] = (await runCli(['--version'])).split('\n')[0].trim();
        Object.assign(status, await withSession((s) => SPEC.status(s)));
        status['app_running'] = await appRunning();
        status['formats'] = SPEC.formats;
        status['opens'] = SPEC.opens;
        status['source'] = PROFILE.repository;
        status['timeout_sec'] = COMMAND_TIMEOUT_SEC;
        return json(status);
      } catch (e) {
        return json({ ...status, ready: false, error: e instanceof Error ? e.message : String(e) }, true);
      }
    },
  );
}
