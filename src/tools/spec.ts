import { existsSync } from 'fs';
import * as path from 'path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { MaterialCraftSession, withSession } from '../engine.js';
import { READ, WRITE, collectInputs, errorResult, json, needDir, outputSchema, size, targetFor, withPreview } from './common.js';
import { AppSpec, Image, SaveBase, matcher } from './types.js';

/** Packages MaterialCraft opens: Substance Designer .sbs and its own .mcraft. */
export const OPENS = ['sbs', 'mcraft'];
const IMAGES = ['png', 'jpg', 'jpeg', 'tga', 'tif', 'tiff', 'bmp', 'webp', 'exr', 'hdr'];
/** Outputs: the texture maps (one file per output), a portable .mcmat material and the package. */
export const FORMATS = ['maps', 'mcmat', 'mcraft', 'sbs'] as const;
const MAP_FORMATS = ['png', 'jpg', 'tga', 'bmp', 'webp', 'exr', 'hdr'] as const;
const SCENES = ['material_ball', 'rounded_cube', 'cube', 'sphere', 'cylinder', 'plane', 'torus'] as const;
/** The pbr template: output node of each usage and the uniform node feeding it. */
const PBR = { basecolor: [2, 1], normal: [4, 3], roughness: [6, 5], metallic: [8, 7], height: [10, 9], ambientocclusion: [12, 11] } as const;

const hex = (v: number) => {
  const c = Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0');
  return `#${c}${c}${c}`;
};

interface MapOpts {
  map_format?: string;
  map_size?: number;
  bit_depth?: number;
}

/**
 * Save once per format: maps (every connected output of the open graph into <stem>_maps/), mcmat (a cooked portable material
 * for TextureCraft), mcraft / sbs (the package).
 */
export async function saveAll(s: MaterialCraftSession, base: SaveBase, formats: string[], o: MapOpts & { graph?: number } = {}): Promise<unknown[]> {
  const out: unknown[] = [];
  s.overwrite = !!base.overwrite;
  const b = { ...base, exts: ['mcmat', 'mcraft', 'sbs'] };
  for (const [i, f] of formats.entries()) {
    if (f === 'maps') {
      const first = targetFor(-1, 'dir', { ...b, output_path: undefined }, '_maps').replace(/\.dir$/, '');
      // like files, an existing folder is kept: the new maps go to <name>_2, _3... unless overwrite
      let dir = first;
      for (let n = 2; !base.overwrite && existsSync(dir); n++) dir = `${first}_${n}`;
      const r = await s.json('outputs_export', { dir, ...(o.graph !== undefined ? { graph: o.graph } : {}), ...(o.map_format ? { format: o.map_format } : {}), ...(o.map_size ? { size: o.map_size } : {}), ...(o.bit_depth ? { depth: o.bit_depth } : {}) });
      const files: string[] = (r?.files ?? []).map((p: string) => (path.isAbsolute(p) ? p : path.join(dir, path.basename(p))));
      out.push({ path: dir, format: f, files });
      continue;
    }
    const p = targetFor(i, f, b);
    if (f === 'mcmat') await s.json('material_export', { path: p, ...(o.graph !== undefined ? { graph: o.graph } : {}), ...(o.map_size ? { size: o.map_size } : {}) });
    else await s.json('package_save', { path: p });
    out.push({ path: p, format: f, bytes: size(p) });
  }
  return out;
}

export async function render(s: MaterialCraftSession, o: { scene?: string; size?: number; hq?: boolean; tiling?: number; node?: number } = {}): Promise<Image | undefined> {
  const px = o.size ?? 768;
  const img = await s.image('view_render', o.node !== undefined ? { view: '2d', node: o.node, width: px, height: px } : { scene: o.scene ?? 'material_ball', width: px, height: px, hq: o.hq ?? true, ...(o.tiling ? { tiling: o.tiling } : {}) });
  return img ? { data: img.data, mimeType: img.mimeType } : undefined;
}

/** Graphs of the package, the open graph's outputs and exposed inputs. */
export async function describe(s: MaterialCraftSession): Promise<Record<string, unknown>> {
  const d = await s.json('session_inspect');
  const g = d?.graph ?? {};
  const nodes = (g.nodes ?? []) as Record<string, any>[];
  return {
    package: d?.documents?.find((x: Record<string, unknown>) => x['active']) ?? d?.package,
    graphs: d?.documents?.find((x: Record<string, unknown>) => x['active'])?.graphs ?? d?.graphs,
    open_graph: { index: g.index, name: g.name, kind: g.kind, size: g.size, nodes: nodes.length, connections: (g.connections ?? []).length },
    outputs: nodes.filter((n) => n['parameters']?.identifier || n['params']?.identifier).map((n) => ({ node: n['id'], identifier: (n['parameters'] ?? n['params']).identifier?.v, usage: (n['parameters'] ?? n['params']).usage?.v })),
    inputs: g.exposed ?? g.inputs,
    warnings: d?.package?.warnings,
    cook_errors: nodes.filter((n) => n['cookError'] || n['error']).map((n) => ({ node: n['id'], error: n['cookError'] ?? n['error'] })),
  };
}

export async function openPackage(s: MaterialCraftSession, file: string, graph?: number | string): Promise<void> {
  await s.json('package_open', { path: file });
  if (graph !== undefined) {
    const d = await s.json('session_inspect');
    const graphs = (d?.documents?.find((x: Record<string, unknown>) => x['active'])?.graphs ?? []) as { index: number; name: string }[];
    const g = graphs.find((x) => x.index === graph || x.name === graph);
    if (!g) throw new Error(`No graph "${graph}" (graphs: ${graphs.map((x) => `${x.index} ${x.name}`).join(', ')}).`);
    await s.cmd('graph.open', { graph: g.index });
  }
}

const mapOptions = {
  map_format: z.enum(MAP_FORMATS).default('png'),
  map_size: z.number().int().min(16).max(8192).optional().describe('Pixels of the larger side (a power of two; default: the graph size).'),
  bit_depth: z.union([z.literal(8), z.literal(16), z.literal(32)]).optional(),
};
const formatsSchema = z.array(z.enum(FORMATS)).min(1).max(FORMATS.length);
const renderOptions = {
  scene: z.enum(SCENES).default('material_ball').describe('3D preview object.'),
  preview: z.boolean().default(true),
};

export function registerMaterialTools(server: McpServer): void {
  server.registerTool(
    'create_material',
    {
      title: 'Create a PBR material',
      description:
        'Make a PBR material with MaterialCraft (a Substance Designer-class node-based material designer): from a photo or texture ' +
        '(image_path: colour from the picture, height from its brightness, a normal map from the height, roughness and ambient occlusion ' +
        'from its tones) or from plain values (colour, roughness, metallic). Saves the texture maps (base colour, normal, roughness, ' +
        'metallic, height, ambient occlusion), a portable .mcmat for TextureCraft and the .mcraft / .sbs package, and returns a 3D render.',
      inputSchema: {
        name: z.string().default('material').describe('Material (graph) and file name.'),
        image_path: z.string().optional().describe('Absolute photo or texture to build the material from (png, jpg, tga, tif, webp, exr...).'),
        color: z.string().default('#808080').describe('Base colour "#rrggbb" (without image_path).'),
        roughness: z.number().min(0).max(1).default(0.5).describe('0 = mirror-smooth, 1 = matte (with image_path: the average).'),
        metallic: z.number().min(0).max(1).default(0),
        height_strength: z.number().min(0).max(10).default(2).describe('With image_path: depth of the normal map from the picture.'),
        invert_height: z.boolean().default(false).describe('With image_path: dark parts are high (bricks between light mortar).'),
        roughness_range: z.number().min(0).max(1).default(0.4).describe('With image_path: how much the roughness varies with the tones.'),
        size: z.number().int().min(16).max(8192).default(1024).describe('Graph size in pixels (a power of two).'),
        formats: formatsSchema.default(['maps', 'mcmat', 'mcraft']),
        ...mapOptions,
        ...renderOptions,
        ...outputSchema,
      },
      annotations: WRITE,
    },
    async (args) => {
      try {
        const dir = needDir(args);
        const [image] = args.image_path ? collectInputs([args.image_path], undefined, IMAGES) : [];
        return await withSession(async (s) => {
          // a package of its own (the engine starts with a sample package open)
          await s.cmd('file.newPackage', { name: args.name });
          const g = await s.json('graph_new', { template: 'pbr', name: args.name, size: args.size });
          // a new package comes with an empty graph of its own: drop it, so the material is the package's only (first) graph
          await s.cmd('graph.delete', { graph: 0 });
          await s.json('node_param', { id: PBR.metallic[1], param: 'color', value: hex(args.metallic) });
          if (!image) {
            await s.json('node_param', { id: PBR.basecolor[1], param: 'color', value: args.color });
            await s.json('node_param', { id: PBR.roughness[1], param: 'color', value: hex(args.roughness) });
          } else {
            const res = await s.json('bitmap_import', { path: image });
            const bmp = (await s.json('node_add', { def: 'bitmap', params: { resource: res?.name }, at: [-600, 0] }))?.id;
            await s.json('node_connect', { from: bmp, to: PBR.basecolor[0] });
            const gray = (await s.json('node_add', { def: 'grayscale_conversion', connectFrom: { node: bmp }, at: [-400, 300] }))?.id;
            const height = (await s.json('node_add', { def: 'levels', connectFrom: { node: gray }, at: [-200, 400], params: args.invert_height ? { out_low: 1, out_high: 0 } : {} }))?.id;
            await s.json('node_connect', { from: height, to: PBR.height[0] });
            const normal = (await s.json('node_add', { def: 'normal', connectFrom: { node: height }, at: [0, 200], params: { intensity: args.height_strength } }))?.id;
            await s.json('node_connect', { from: normal, to: PBR.normal[0] });
            const half = args.roughness_range / 2;
            const lo = Math.max(0, args.roughness - half);
            const hi = Math.min(1, args.roughness + half);
            // bright areas are smoother: roughness runs from hi (dark) to lo (bright)
            const rough = (await s.json('node_add', { def: 'levels', connectFrom: { node: gray }, at: [0, 500], params: { out_low: hi, out_high: lo } }))?.id;
            await s.json('node_connect', { from: rough, to: PBR.roughness[0] });
            const ao = (await s.json('node_add', { def: 'levels', connectFrom: { node: height }, at: [0, 700], params: { out_low: 0.55, out_high: 1 } }))?.id;
            await s.json('node_connect', { from: ao, to: PBR.ambientocclusion[0] });
          }
          const outputs = await saveAll(s, { stemSource: path.join(dir, args.name), name: args.name, suffix: '', output_dir: dir, output_path: args.output_path, overwrite: args.overwrite }, args.formats, { ...args, graph: 0 });
          const img = args.preview ? await render(s, { scene: args.scene }).catch(() => undefined) : undefined;
          return withPreview({ success: true, graph: g?.name, from_image: image ?? null, outputs }, [img]);
        });
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'cook_material',
    {
      title: 'Cook a material package',
      description:
        'Open a Substance Designer .sbs or a MaterialCraft .mcraft package, optionally set its exposed inputs (by id) and pick a graph, ' +
        'then cook it into texture maps, a portable .mcmat and / or a converted package (.sbs ↔ .mcraft). Unsupported nodes are kept as ' +
        'placeholders and listed in warnings. The input is never changed.',
      inputSchema: {
        input_path: z.string(),
        graph: z.union([z.number().int().min(0), z.string()]).optional().describe('Graph index or name (default: the first).'),
        values: z.record(z.string(), z.any()).default({}).describe('Exposed input values by id (see get_material_info).'),
        formats: formatsSchema.default(['maps']),
        suffix: z.string().default(''),
        ...mapOptions,
        ...renderOptions,
        ...outputSchema,
      },
      annotations: WRITE,
    },
    async (args) => {
      try {
        const [file] = collectInputs([args.input_path], undefined, OPENS);
        return await withSession(async (s) => {
          await openPackage(s, file, args.graph);
          for (const [id, value] of Object.entries(args.values)) await s.cmd('graph.exposed.set', { id, value });
          const outputs = await saveAll(s, { stemSource: file, suffix: args.suffix, output_dir: args.output_dir, output_path: args.output_path, overwrite: args.overwrite }, args.formats, { ...args, graph: undefined });
          const info = await describe(s);
          const img = args.preview ? await render(s, { scene: args.scene }).catch(() => undefined) : undefined;
          return withPreview({ success: true, input: file, graph: info['open_graph'], warnings: info['warnings'], outputs }, [img]);
        });
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'export_material',
    {
      title: 'Export / convert materials',
      description:
        'Cook one or many packages (.sbs, .mcraft) into texture maps (png, jpg, tga, exr...), portable .mcmat materials or converted ' +
        'packages, one after another. Inputs are never changed; outputs go next to each input or into output_dir.',
      inputSchema: {
        input_paths: z.array(z.string()).max(200).default([]),
        input_dir: z.string().optional(),
        formats: formatsSchema.default(['maps']),
        ...mapOptions,
        output_dir: z.string().optional(),
        overwrite: z.boolean().default(false),
      },
      annotations: WRITE,
    },
    async (args) => {
      try {
        const files = collectInputs(args.input_paths, args.input_dir, OPENS);
        const results: unknown[] = [];
        for (const file of files) {
          try {
            const outputs = await withSession(async (s) => {
              await openPackage(s, file);
              return saveAll(s, { stemSource: file, suffix: '', output_dir: args.output_dir, overwrite: args.overwrite }, args.formats, args);
            });
            results.push({ input: file, success: true, outputs });
          } catch (e) {
            results.push({ input: file, success: false, error: e instanceof Error ? e.message : String(e) });
          }
        }
        const ok = results.filter((r) => (r as { success: boolean }).success).length;
        return json({ success: ok === files.length, succeeded: ok, failed: files.length - ok, results }, ok === 0);
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'render_material',
    {
      title: 'Render a material',
      description: 'Pictures of a material package: on 3D objects (ball, rounded cube, sphere, plane, torus...) and / or a node in 2D, optionally saved as PNG.',
      inputSchema: {
        input_path: z.string(),
        graph: z.union([z.number().int().min(0), z.string()]).optional(),
        scenes: z.array(z.enum(SCENES)).min(1).max(4).default(['material_ball']),
        tiling: z.number().positive().max(64).optional().describe('UV repeats on the object.'),
        size: z.number().int().min(64).max(2048).default(768),
        save: z.boolean().default(false),
        ...outputSchema,
      },
      annotations: WRITE,
    },
    async (args) => {
      try {
        const [file] = collectInputs([args.input_path], undefined, OPENS);
        return await withSession(async (s) => {
          await openPackage(s, file, args.graph);
          const imgs: (Image | undefined)[] = [];
          for (const sc of args.scenes) imgs.push(await render(s, { scene: sc, size: args.size, tiling: args.tiling }));
          const files: string[] = [];
          if (args.save) {
            const { writeFileSync } = await import('fs');
            for (const [i, img] of imgs.entries()) {
              if (!img) continue;
              const p = targetFor(-1, 'png', { stemSource: file, suffix: '', exts: ['png'], output_dir: args.output_dir, overwrite: args.overwrite }, `_${args.scenes[i]}`);
              writeFileSync(p, Buffer.from(img.data, 'base64'));
              files.push(p);
            }
          }
          return withPreview({ success: true, input: file, scenes: args.scenes, ...(files.length ? { files } : {}) }, imgs);
        });
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'get_material_info',
    {
      title: 'Material info',
      description: 'What a package holds: its graphs, the open graph\'s outputs (usages), exposed inputs, node count, cook errors and import warnings. Read only.',
      inputSchema: { input_path: z.string(), graph: z.union([z.number().int().min(0), z.string()]).optional() },
      annotations: READ,
    },
    async (args) => {
      try {
        const [file] = collectInputs([args.input_path], undefined, OPENS);
        return json(
          await withSession(async (s) => {
            await openPackage(s, file, args.graph);
            return { success: true, input: file, ...(await describe(s)) };
          }),
        );
      } catch (e) {
        return errorResult(e);
      }
    },
  );
}

export const registerAppTools = registerMaterialTools;

export const SPEC: AppSpec = {
  catalogTitle: 'List commands, nodes, scenes, formats',
  catalogDescription: 'What MaterialCraft can do: commands (for run_materialcraft_commands), nodes (the node library with ports and parameters), scenes (3D preview objects) and formats.',
  catalogKinds: ['commands', 'nodes', 'scenes', 'formats'],
  async catalog(kind, filter) {
    if (kind === 'formats') return { open: OPENS, save: FORMATS, maps: MAP_FORMATS, images: IMAGES };
    if (kind === 'scenes') return { scenes: SCENES };
    return withSession(async (s) => {
      const m = matcher(filter);
      if (kind === 'nodes') {
        const l = ((await s.json('library_list', {})) ?? []) as Record<string, unknown>[];
        const list = l.filter((n) => m(n['id'], n['label'], n['category']));
        return { count: list.length, nodes: list };
      }
      const l = ((await s.json('command_list', {})) ?? []) as Record<string, unknown>[];
      const list = l.filter((c) => m(c['id'], c['label'], (c['menu'] as string[] | undefined)?.join(' ')));
      return { count: list.length, commands: list.slice(0, 300), truncated: list.length > 300 };
    });
  },
  runDescription:
    'Advanced: run any MaterialCraft commands in order (graph.*, node.*, edit.*...) plus the engine tools graph_new / node_add / ' +
    'node_connect / node_param / library_list / session_inspect / bitmap_import (step id = the tool name), on a new or an opened ' +
    'package, then save maps, .mcmat or the package. Parameters can use "$steps[N].field" for a value returned by step N (0-based), ' +
    'e.g. "$steps[0].id". Without open_path the steps start on a new package whose empty PBR graph (index 0: uniform nodes 1, 3, 5, 7, 9, 11 feed the outputs basecolor, normal, roughness, metallic, height, ambientocclusion) is open.',
  formats: [...FORMATS],
  opens: OPENS,
  engineTools: new Set(['graph_new', 'node_add', 'node_connect', 'node_param', 'library_list', 'session_inspect', 'bitmap_import', 'command_batch']),
  open: (s, file) => openPackage(s, file),
  start: async (s) => void (await s.cmd('file.newPackage', { name: 'materialcraft' })),
  save: (s, base, formats) => saveAll(s, base, formats),
  preview: (s) => render(s),
  statusDescription: 'Check the MaterialCraft installation: platform, executables, version, engine commands, node library, formats, whether the app is running.',
  async status(s) {
    const cmds = ((await s.json('command_list', {})) ?? []) as unknown[];
    const nodes = ((await s.json('library_list', {})) ?? []) as unknown[];
    return { commands: cmds.length, nodes: nodes.length, scenes: SCENES };
  },
};

export const INSTRUCTIONS =
  'Makes PBR materials with the engine of the locally installed MaterialCraft (Windows, macOS, Linux), an open-source Substance ' +
  'Designer-class node-based material designer: materials from a photo or texture (colour, height, normal, roughness and ambient ' +
  'occlusion maps derived from it) or from plain values; cooking of Substance Designer .sbs and MaterialCraft .mcraft packages into ' +
  'texture maps (png, jpg, tga, exr...) with exposed inputs set; portable .mcmat materials for TextureCraft; .sbs ↔ .mcraft ' +
  'conversion; 3D renders on a ball, cube, sphere, plane or torus. All paths must be absolute; inputs are only read; files are never ' +
  'overwritten unless overwrite is true. The engine runs headless and never touches the MaterialCraft app. list_materialcraft_catalog ' +
  'lists the commands and nodes; run_materialcraft_commands runs any engine command or node tool.';
