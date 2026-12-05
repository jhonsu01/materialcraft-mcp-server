# Changelog

## [1.0.2] - 2026-12-05
### Fixed
- `run_materialcraft_commands`: a save or export command aimed at a file that already exists is refused unless `overwrite: true` (files written earlier in the same job can still be saved again). Folders are refused as command inputs.
- An existing output folder of maps or textures is kept, like an existing file: the new maps go to a new folder (`_2`, `_3`...) unless `overwrite: true`. Before, new maps were written into it.
- The render tool is marked as a tool that can write files (it saves PNG files when `save` is true).
- Input files given one by one are checked against the supported types too, not only the files found in a folder.
### Verified
- MaterialCraft 0.4.1 on Windows 11 and Debian 12 (Docker): 25/25 end-to-end checks each; 11 unit tests.

## [1.0.1] - 2026-12-05
### Fixed
- `create_material`: the saved package held an empty extra graph first (the one a new package starts with), so `cook_material`,
  `render_material` and `get_material_info` on the saved .sbs / .mcraft worked on that empty graph (flat maps, a white render).
  The package now holds only the material's graph.
- `run_materialcraft_commands`: the description says which graph a new package starts with.
### Verified
- MaterialCraft 0.4.1 on Windows 11 and Debian 12 (Docker): 20/20 end-to-end checks each (new: one graph in the saved
  package, the cooked base colour is the picture; both fail on 1.0.0).

## [1.0.0] - 2026-12-05
### Added
- First release: 9 tools over MaterialCraft's headless engine (`materialcraft-cli mcp`) for Windows, macOS and Linux: `create_material`, `cook_material`, `export_material`, `render_material`, `get_material_info`, `list_materialcraft_catalog`, `run_materialcraft_commands`, `open_in_materialcraft`, `get_materialcraft_status`.
- **Create** PBR materials from a photo or texture (base colour, height from its brightness, a normal map, roughness and ambient occlusion from its tones) or from plain values (colour, roughness, metallic).
- **Cook** Substance Designer .sbs and MaterialCraft .mcraft packages into texture maps (png, jpg, tga, exr, 8 to 32 bits) with their exposed inputs set, for one package or many.
- **Convert** between .sbs and .mcraft and export portable .mcmat materials for TextureCraft.
- **Render** materials on a ball, rounded cube, sphere, plane or torus, and read the graphs, outputs and inputs of a package.
- Every job runs a fresh engine confined to its own temporary folder: the files it reads are copied in, the files it writes are moved to where they were asked for, and inputs are never changed. Outputs never replace existing files unless `overwrite: true`.
- MaterialCraft is found in the standard install folders, including `C:\Program Files\ArtCraft\MaterialCraft` (ArtCraft Launcher), or through `MATERIALCRAFT_DIR` / `MATERIALCRAFT_CLI`.
### Verified
- MaterialCraft 0.4.1 on Windows 11 and Debian 12 (Docker): 18/18 end-to-end checks each; 11 unit tests.
