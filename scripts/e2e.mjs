// End-to-end test over real MCP stdio against dist/bundle.cjs (what the .mcpb runs).
// Needs MaterialCraft installed. Usage: npm run build && npm run test:e2e
// E2E_BUNDLE=<path to bundle.cjs> tests another build (e.g. the contents of an unpacked .mcpb).
// Writes its own synthetic inputs into a temp folder whose name has spaces and accents (no personal files).
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { deflateSync } from 'zlib';

const out = mkdtempSync(join(tmpdir(), 'mt-e2e-'));
const src = join(out, 'Archivos ñandú (prueba)');
mkdirSync(src, { recursive: true });

// --- tiny PNG writer
function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(path, w, h, pixel) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [r, g, b] = pixel(x, y);
    const o = y * (w * 3 + 1) + 1 + x * 3;
    raw[o] = r; raw[o + 1] = g; raw[o + 2] = b;
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}

const bundle = process.env.E2E_BUNDLE || fileURLToPath(new URL('../dist/bundle.cjs', import.meta.url));
const client = new Client({ name: 'materialcraft-e2e', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [bundle], stderr: 'inherit' }));

let failures = 0;
const check = (ok, label) => {
  console.log(`${ok ? '  OK ' : '  FAIL'} ${label}`);
  if (!ok) failures++;
};
async function call(name, args = {}) {
  const r = await client.callTool({ name, arguments: args }, undefined, { timeout: 900_000 });
  const text = r.content.find((c) => c.type === 'text')?.text ?? '{}';
  const images = r.content.filter((c) => c.type === 'image').length;
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = { raw: text, error: text };
  }
  if (r.isError) console.log(`     ! ${name}: ${String(body.error ?? text).slice(0, 300)}`);
  return { body, images, isError: !!r.isError };
}
const exists = (p) => !!p && existsSync(p) && statSync(p).size > 0;
const t0 = Date.now();

const listed = (await client.listTools()).tools;
const tools = listed.map((t) => t.name).sort();
console.log(`bundle: ${bundle}\nout: ${out}\ntools (${tools.length}): ${tools.join(', ')}`);
check(tools.length === 9, '9 tools');
check(!JSON.stringify(listed).includes('"items":['), 'no JSON Schema tuples (Z.ai/GLM error 1210)');
const st = await call('get_materialcraft_status');
check(st.body.ready && /materialcraft/i.test(st.body.version ?? ''), `status: ${st.body.version}`);
const cat = await call('list_materialcraft_catalog', { kind: 'formats' });
check(cat.body.success, 'catalog formats');

// a synthetic brick photo
const photo = join(src, 'ladrillos ñandú.png');
png(photo, 256, 256, (x, y) => {
  const row = Math.floor(y / 32), off = row % 2 ? 32 : 0;
  const mortar = y % 32 < 4 || (x + off) % 64 < 4;
  return mortar ? [205, 200, 190] : [150 + ((x * 7 + y * 13) % 30), 60, 40];
});

// create_material from the photo
const fromPhoto = await call('create_material', { name: 'Ladrillo ñandú', image_path: photo, invert_height: true, height_strength: 3, roughness: 0.7, size: 512, formats: ['maps', 'mcmat', 'sbs'], output_dir: src, scene: 'rounded_cube' });
const outs = Object.fromEntries((fromPhoto.body.outputs ?? []).map((o) => [o.format, o]));
const maps = outs.maps?.files ?? [];
check(!fromPhoto.isError && maps.length === 6 && maps.every(exists), `create_material from a photo: 6 maps (${maps.map((f) => f.split(/[\/]/).pop()).join(', ')})`);
check(exists(outs.mcmat?.path) && exists(outs.sbs?.path), '.mcmat and .sbs');
check(fromPhoto.images === 1, 'a 3D render');
check(typeof fromPhoto.body.files_markdown === 'string' && fromPhoto.body.files_markdown.includes('file:///'), 'files_markdown links');
const sbs = outs.sbs?.path;

// create_material from values
const gold = await call('create_material', { name: 'Oro', color: '#D4AF37', roughness: 0.25, metallic: 1, size: 256, formats: ['maps', 'mcraft'], output_dir: src, map_format: 'jpg' });
const gouts = Object.fromEntries((gold.body.outputs ?? []).map((o) => [o.format, o]));
check(!gold.isError && gouts.maps?.files?.length === 6 && gouts.maps.files.every((f) => f.endsWith('.jpg')) && exists(gouts.mcraft?.path), 'create_material from values: 6 JPG maps + .mcraft');

// info and cooking the saved .sbs
const info = await call('get_material_info', { input_path: sbs });
check(info.body.success && (info.body.outputs ?? []).length === 6, `info: ${info.body.outputs?.map((o) => o.identifier).join(', ')}`);
check((info.body.graphs ?? []).length === 1, `the saved package holds only the material's graph (${(info.body.graphs ?? []).map((g) => g.name).join(', ')})`);
const cookedPng = await call('cook_material', { input_path: sbs, formats: ['maps'], map_format: 'png', map_size: 256, preview: false, output_dir: join(out, 'cocinado png') });
const base = (cookedPng.body.outputs?.[0]?.files ?? []).find((f) => /basecolor\.png$/.test(f));
check(exists(base) && statSync(base).size > 20000, `the cooked base colour is the brick picture, not a flat colour (${base ? statSync(base).size : 0} bytes)`);
const before = readFileSync(sbs);
const cooked = await call('cook_material', { input_path: sbs, formats: ['maps', 'mcraft'], map_format: 'tga', map_size: 256, output_dir: join(out, 'cocinado') });
const couts = Object.fromEntries((cooked.body.outputs ?? []).map((o) => [o.format, o]));
check(!cooked.isError && couts.maps?.files?.length === 6 && couts.maps.files.every((f) => exists(f) && f.endsWith('.tga')) && exists(couts.mcraft?.path), 'cook_material: .sbs → 6 TGA maps + .mcraft');
check(Buffer.compare(before, readFileSync(sbs)) === 0, 'input left untouched');

// export several packages; never overwrite
const conv = await call('export_material', { input_paths: [sbs, gouts.mcraft?.path], formats: ['mcmat'], output_dir: join(out, 'exportados') });
check(conv.body.succeeded === 2 && conv.body.results.every((r) => r.outputs.every((o) => exists(o.path))), 'export_material: 2 packages → .mcmat');
const again = await call('export_material', { input_paths: [sbs], formats: ['mcmat'], output_dir: join(out, 'exportados') });
check(/_2\.mcmat$/.test(again.body.results?.[0]?.outputs?.[0]?.path ?? ''), 'existing output kept (writes _2)');

// render on several objects
const ren = await call('render_material', { input_path: sbs, scenes: ['sphere', 'plane'], tiling: 2, size: 384, save: true, output_dir: join(out, 'renders') });
check(ren.images === 2 && ren.body.files?.length === 2 && ren.body.files.every(exists), 'render_material: 2 pictures + PNG files');

// advanced: build a graph node by node
const run = await call('run_materialcraft_commands', {
  steps: [
    { id: 'graph_new', params: { template: 'pbr', name: 'Azul', size: 256 } },
    { id: 'node_param', params: { id: 1, param: 'color', value: '#1E88E5' } },
  ],
  formats: ['maps', 'mcraft'],
  name: 'azul',
  output_dir: src,
});
check(run.body.success && run.body.completed === 2 && run.body.outputs?.[0]?.files?.length >= 1 && run.images === 1, 'run_materialcraft_commands: 2 steps + maps + preview');
const nodes = await call('list_materialcraft_catalog', { kind: 'nodes', filter: 'blend' });
check(nodes.body.count >= 1, `catalog nodes "blend": ${nodes.body.count}`);

// safety: no overwrite, absolute paths only, inputs untouched
const rel = await call('get_material_info', { input_path: 'relativo.sbs' });
check(rel.isError && /absolute/i.test(JSON.stringify(rel.body)), 'relative paths rejected');

const gold2 = await call('create_material', { name: 'Oro', color: '#D4AF37', roughness: 0.25, metallic: 1, size: 256, formats: ['maps'], output_dir: src, map_format: 'jpg', preview: false });
check(!gold2.isError && /Oro_maps_2"/.test(JSON.stringify(gold2.body)), 'an existing maps folder is kept: new maps in Oro_maps_2');

// a raw save onto an existing file needs overwrite; folders and other file types are refused
const victim = join(out, 'existente.mcraft');
writeFileSync(victim, 'keep me');
const raw = await call('run_materialcraft_commands', { steps: [{ id: 'graph_new', params: { template: 'pbr', name: 'X', size: 64 } }, { id: 'package_save', params: { path: victim } }], preview: false });
check(!raw.body.success && /already exists/.test(JSON.stringify(raw.body)) && readFileSync(victim, 'utf8') === 'keep me', 'raw save onto an existing file refused without overwrite');
const raw2 = await call('run_materialcraft_commands', { steps: [{ id: 'graph_new', params: { template: 'pbr', name: 'X', size: 64 } }], formats: ['mcraft'], output_path: victim, overwrite: true, preview: false });
check(raw2.body.success && readFileSync(victim, 'utf8') !== 'keep me', 'raw save replaces it with overwrite: true');
const rawDir = await call('run_materialcraft_commands', { steps: [{ id: 'file.open', params: { path: out } }], preview: false });
check(!rawDir.body.success && /folder/.test(JSON.stringify(rawDir.body)), 'folders refused as command inputs');
writeFileSync(join(out, 'nota.txt'), 'x');
const wrongExt = await call('get_material_info', { input_path: join(out, 'nota.txt') });
check(wrongExt.isError && /Unsupported file type/.test(JSON.stringify(wrongExt.body)), 'files of other types refused');

await client.close();
console.log(failures === 0 ? `\nALL OK in ${((Date.now() - t0) / 1000).toFixed(1)} s (${out})` : `\n${failures} FAILED (${out})`);
process.exit(failures === 0 ? 0 : 1);
