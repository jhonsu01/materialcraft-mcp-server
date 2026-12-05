import { mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { describe, expect, it } from 'vitest';
import { cleanEnv, connectorDir, resolveInstall, resolveInt } from '../../src/config.js';
import { resolveOutputPath } from '../../src/paths.js';
import { PROFILE } from '../../src/profile.js';
import { substitute } from '../../src/tools/advanced.js';
import { collectInputs, nameStem, parsePages } from '../../src/tools/common.js';
import { FORMATS, OPENS } from '../../src/tools/spec.js';

describe('install detection', () => {
  it('finds materialcraft-cli in Program Files, in the ArtCraft Launcher folder and from MATERIALCRAFT_DIR', () => {
    const win = (dir: string) => resolveInstall({ ProgramFiles: 'C:\\Program Files' }, (p) => p === `${dir}\\materialcraft-cli.exe`, 'win32', 'C:\\Users\\u');
    expect(win('C:\\Program Files\\MaterialCraft').cli).toBe('C:\\Program Files\\MaterialCraft\\materialcraft-cli.exe');
    expect(win('C:\\Program Files\\ArtCraft\\MaterialCraft').cli).toBe('C:\\Program Files\\ArtCraft\\MaterialCraft\\materialcraft-cli.exe');
    const env = resolveInstall({ MATERIALCRAFT_DIR: 'D:\\Tools\\MaterialCraft' }, (p) => p === 'D:\\Tools\\MaterialCraft\\materialcraft-cli.exe', 'win32', 'C:\\Users\\u');
    expect(env.cli).toBe('D:\\Tools\\MaterialCraft\\materialcraft-cli.exe');
    const linux = resolveInstall({}, (p) => p === '/usr/bin/materialcraft-cli', 'linux', '/home/u');
    expect(linux.cli).toBe('/usr/bin/materialcraft-cli');
    expect(resolveInstall({}, () => false, 'darwin', '/Users/u').cli).toBeUndefined();
  });
  it('treats an unfilled ${user_config.x} as unset', () => {
    expect(cleanEnv('${user_config.materialcraft_dir}')).toBeUndefined();
    expect(cleanEnv(' "C:\\x" ')).toBe('C:\\x');
    expect(resolveInt('12', 5)).toBe(12);
    expect(resolveInt('x', 5)).toBe(5);
    expect(connectorDir({ APPDATA: 'C:\\A' }, 'win32', 'C:\\Users\\u')).toBe('C:\\A\\materialcraft-mcp-server');
  });
});

describe('engine profile', () => {
  it('confines every session to its own folder', () => {
    const args = PROFILE.mcpArgs('/tmp/x');
    expect(args[0]).toBe('mcp');
    expect(args.filter((a) => a === '/tmp/x').length).toBeGreaterThanOrEqual(1);
    expect(PROFILE.repository).toMatch(/^https:\/\/github\.com\//);
  });
  it('lists what it opens and saves', () => {
    expect(OPENS.length).toBeGreaterThan(0);
    expect(FORMATS.length).toBeGreaterThan(0);
  });
});

describe('steps', () => {
  it('replaces $steps[N] references with earlier results', () => {
    expect(substitute({ a: '$steps[0].id', b: ['$steps[1].list[1]'], c: 'plain' }, [{ id: 7 }, { list: [1, 2] }])).toEqual({ a: 7, b: [2], c: 'plain' });
    expect(() => substitute('$steps[3].id', [])).toThrow(/not available/);
  });
});

describe('files', () => {
  const dir = mkdtempSync(join(tmpdir(), 'materialcraft-unit-'));
  writeFileSync(join(dir, 'a.txt'), 'x');
  it('needs absolute, existing inputs', () => {
    expect(() => collectInputs(['relative.txt'])).toThrow(/absolute/);
    expect(() => collectInputs([join(dir, 'missing.txt')])).toThrow(/not found/);
    expect(collectInputs([], dir, ['txt'])).toEqual([join(dir, 'a.txt')]);
  });
  it('never replaces an existing output', () => {
    const r = resolveOutputPath({ inputPath: join(dir, 'a.txt'), ext: 'txt', suffix: '', outputDir: dir });
    expect('path' in r && r.path).toBe(join(dir, 'a_2.txt'));
  });
  it('parses page ranges and file names', () => {
    expect(parsePages('1-3,5', 6)).toEqual([1, 2, 3, 5]);
    expect(nameStem('plan.v2.txt', ['txt'])).toBe('plan.v2');
  });
});
