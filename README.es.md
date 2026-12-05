<p align="center"><img src="icon.png" width="120" alt="Icono de MaterialCraft Bridge"></p>

<h1 align="center">MaterialCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <b>Español</b> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Deja que Claude cree materiales PBR con el <b>MaterialCraft</b> instalado en tu equipo — <b>Windows, macOS y Linux</b>:<br>
  materiales a partir de una foto o de valores, paquetes .sbs de Substance Designer convertidos en mapas de textura, materiales portátiles .mcmat y renders 3D.
</p>

---

## Por qué

[MaterialCraft](https://github.com/storytold/materialcraft) es un diseñador de materiales por nodos de código abierto al estilo de Substance Designer, con una CLI sin interfaz (`materialcraft-cli`) que abre paquetes .sbs, y un modo MCP. Este servidor [Model Context Protocol](https://modelcontextprotocol.io) lo convierte en **herramientas de archivo de entrada / archivo de salida** para Claude, para que puedas pedir cosas como:

> *"Convierte esta foto de ladrillos en un material PBR y exporta los mapas."*
> *"Cocina este .sbs en mapas PNG de 2K con su entrada de rugosidad a 0,3."*
> *"Haz un material de oro cepillado y renderízalo sobre una esfera."*
> *"Convierte cada .sbs de esta carpeta a .mcraft."*

Hermano de [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [figcraft-mcp-server](https://github.com/jhonsu01/figcraft-mcp-server), [anicraft-mcp-server](https://github.com/jhonsu01/anicraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server) y [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Plataformas

| SO | Paquete de MaterialCraft que instalar | Dónde lo encuentra el servidor (sin configurar nada) | Estado |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI o zip portable | `C:\Program Files\MaterialCraft`, `C:\Program Files\ArtCraft\MaterialCraft`, `%LOCALAPPDATA%\Programs\MaterialCraft`, `PATH` | ✅ Verificado (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` o `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/materialcraft/bin`, `~/.local/bin`, `PATH` | ✅ Verificado (Debian 12, sin interfaz) |
| **macOS** 11+ (Apple silicon e Intel) | `.dmg` (la app) **más** `materialcraft-cli-<versión>-macos-universal.zip` | `/Applications/MaterialCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Soportado, aún sin probar en un Mac |

Todas las descargas: [versiones de MaterialCraft](https://github.com/storytold/materialcraft/releases) (también hay un tar.gz para FreeBSD; apunta `MATERIALCRAFT_DIR` a él). En cualquier otra ubicación: define `MATERIALCRAFT_DIR` (carpeta, raíz del `.tar.gz` o `MaterialCraft.app`) o `MATERIALCRAFT_CLI`.

- **macOS:** el DMG solo contiene la app. Descomprime el zip aparte de `materialcraft-cli` y mueve `materialcraft-cli` a `/usr/local/bin` (o apunta `MATERIALCRAFT_CLI` a él). La primera ejecución comprueba en línea la notarización de Apple.
- **Linux:** la AppImage y el Flatpak solo contienen la app, no `materialcraft-cli`; usa el deb, el rpm o el tar.gz. Para una app AppImage, define `MATERIALCRAFT_APP` para que `open_in_materialcraft` pueda abrirla. En un servidor sin GPU, la configuración verificada usó `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`.

## Cómo funciona

| Parte | Qué es |
| --- | --- |
| **Motor de MaterialCraft** (`materialcraft-cli mcp`) | El propio motor de MaterialCraft: grafos de nodos atómicos, el lector y escritor de .sbs, el cocinado que genera cada salida y el render de vista previa 3D. Se inicia nuevo en cada trabajo, confinado a una carpeta temporal privada, y nunca toca la app de MaterialCraft. |
| **Servidor MCP** (Node.js) | 9 herramientas de alto nivel. Construye un grafo PBR a partir de una foto (color, altura, normal, rugosidad, oclusión ambiental) o de valores, cocina paquetes en mapas y devuelve un render 3D. |

## Herramientas

| Herramienta | Qué hace |
| --- | --- |
| `create_material` | Un material PBR a partir de una foto o textura (color base, altura según el brillo, un mapa normal, rugosidad y oclusión ambiental según los tonos) o de valores (color, rugosidad, metálico); se guarda como mapas, .mcmat y .mcraft / .sbs |
| `cook_material` | Un paquete .sbs o .mcraft con sus entradas expuestas fijadas → mapas de textura (png, jpg, tga, exr, de 8 a 32 bits), .mcmat o un paquete convertido |
| `export_material` | Un paquete, una lista o una carpeta → mapas, .mcmat o paquetes convertidos |
| `render_material` | Imágenes de un material sobre una bola, un cubo redondeado, una esfera, un plano o un toro |
| `get_material_info` | Grafos, salidas, entradas expuestas, número de nodos, errores de cocinado y avisos de importación |
| `list_materialcraft_catalog` | Comandos del motor, nodos, escenas 3D y formatos |
| `run_materialcraft_commands` | Cualquier comando del motor más `graph_new`, `node_add`, `node_connect`, `node_param`... en una sesión (referencias `$steps[N].campo`), y luego guardar |
| `open_in_materialcraft` | Abre paquetes en la app de MaterialCraft |
| `get_materialcraft_status` | Plataforma, instalación, versión, comandos y nodos |

| | |
| --- | --- |
| **Lee** | .sbs, .mcraft; imágenes (png, jpg, tga, tif, bmp, webp, exr, hdr) |
| **Escribe** | mapas de textura (png, jpg, tga, bmp, webp, exr, hdr), .mcmat, .mcraft, .sbs |

Los nodos de .sbs no compatibles se conservan como marcadores y aparecen en los avisos.

## Ejemplo

```json
{
  "name": "Old bricks",
  "image_path": "C:\\Textures\\bricks.jpg",
  "invert_height": true,
  "height_strength": 3,
  "roughness": 0.7,
  "size": 2048,
  "formats": ["maps", "mcmat", "sbs"],
  "map_format": "png",
  "scene": "rounded_cube",
  "output_dir": "C:\\Materials"
}
```

## Requisitos

- **MaterialCraft** con `materialcraft-cli` (probado con **0.4.1**); ver [Plataformas](#plataformas)
- Node.js ≥ 20 (incluido en Claude Desktop para instalaciones `.mcpb`)

## Instalación

### Claude Desktop (recomendado, todas las plataformas)

1. Descarga `materialcraft-mcp-server.mcpb` de la [última versión](https://github.com/jhonsu01/materialcraft-mcp-server/releases/latest).
2. Haz doble clic (o arrástralo a Claude Desktop → *Configuración → Extensiones*) y pulsa **Instalar**.
3. Opcional: si MaterialCraft no está en una ubicación estándar, indica su carpeta o la ruta de `materialcraft-cli` en la configuración de la extensión.

### Claude Code y Cowork (plugin)

Añade el marketplace `jhonsu01/sunsam-plugins` (en Claude Code: `/plugin marketplace add jhonsu01/sunsam-plugins`; en la app de Claude: *Plugins → Añadir → Añadir marketplace*) e instala **materialcraft-bridge**.

### Sunsam Code

Instala **MaterialCraft Bridge** desde el marketplace de [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode), o suelta el `.mcpb` en *MCP → Instalar extensión*.

### Codex (OpenAI)

**Recomendado — el marketplace (recibe actualizaciones):** *Complementos → Añadir → Añadir marketplace*, origen `jhonsu01/craft-marketplace`, referencia `main`, y luego instala **MaterialCraft Bridge** desde **Craft Bridges** ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). Las versiones nuevas llegan al actualizar el marketplace. O sube el zip (Codex lo guarda en tu cuenta y rechaza un zip más nuevo con el mismo nombre):

1. Descarga `materialcraft-mcp-server-<versión>-codex.zip` de la [última versión](https://github.com/jhonsu01/materialcraft-mcp-server/releases/latest).
2. En Codex: *Complementos → Añadir → Nuevo complemento*, elige el zip y pulsa **Añadir complemento**.
3. Codex arranca el servidor con `node`, así que Node.js ≥ 20 debe estar en el `PATH`. Si MaterialCraft no está en una ubicación estándar, define `MATERIALCRAFT_DIR` o `MATERIALCRAFT_CLI` como variables de entorno del sistema (Codex no tiene formulario de configuración para complementos locales).

### DeepSeek Harness

1. *Plugins → Add plugin*, escribe `github:jhonsu01/craft-marketplace#path:/plugins/materialcraft-mcp-server` y pulsa **Install** y luego **Enable now**.
2. Harness arranca el servidor con su propio cliente MCP y `node` (Node.js ≥ 20 en el `PATH`); las herramientas aparecen como `mcp__materialcraft__<herramienta>` y los archivos de salida como tarjetas que se abren en Harness.
3. Harness aún no actualiza los plugins por sí solo: para actualizar, desinstala el plugin y vuelve a instalarlo con la misma dirección.

### Claude Code / otros clientes MCP

```bash
git clone https://github.com/jhonsu01/materialcraft-mcp-server.git
cd materialcraft-mcp-server
npm install
npm run build
```

Windows:

```bash
claude mcp add materialcraft -- node "%CD%\dist\bundle.cjs"
```

macOS / Linux:

```bash
claude mcp add materialcraft -- node "$PWD/dist/bundle.cjs"
```

## Configuración

| Variable | Significado |
| --- | --- |
| `MATERIALCRAFT_DIR` | Carpeta de MaterialCraft, uno de sus ejecutables, la raíz de un `.tar.gz` (con `bin/`) o `MaterialCraft.app`. Por defecto: detección automática |
| `MATERIALCRAFT_CLI` | Ruta de `materialcraft-cli` / `materialcraft-cli.exe` (tiene prioridad sobre `MATERIALCRAFT_DIR`) |
| `MATERIALCRAFT_APP` | Ruta de la app de escritorio cuando está en otro sitio (p. ej. una AppImage de Linux) |
| `MATERIALCRAFT_MCP_TIMEOUT` | Segundos máximos por llamada al motor (por defecto 3600) |

## Seguridad

- Los archivos **nunca se sobrescriben** salvo con `overwrite: true`: en carpetas se usa un nombre libre (`_2`) y un `output_path` existente es un error. Las entradas solo se leen; un archivo editado solo se guarda como copia nueva (`_edited`).
- Todas las rutas deben ser absolutas. El motor se ejecuta sin interfaz, confinado a una carpeta temporal privada en cada trabajo (las entradas se copian dentro y las salidas se mueven fuera), y nunca toca la app de MaterialCraft.
- Todo se ejecuta en local, sin acceso a la red. Cada tarea usa un motor privado en una carpeta temporal que se borra al final.

## Desarrollo

```bash
npm run build       # TypeScript + bundle de un solo archivo (dist/bundle.cjs)
npm test            # pruebas unitarias (lógica de rutas de Windows, macOS y Linux)
npm run test:e2e    # 18 comprobaciones de extremo a extremo por MCP stdio real (una foto sintética de ladrillos)
npm run pack:mcpb   # materialcraft-mcp-server.mcpb
npm run pack:codex  # zip del plugin para Codex / DeepSeek Harness
```

Prueba de Linux en Docker (descomprime antes `materialcraft-<versión>-linux-x86_64.tar.gz`):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/ruta/a/materialcraft-0.4.1-linux-x86_64:/opt/materialcraft:ro" -e MATERIALCRAFT_DIR=/opt/materialcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## Licencia

Apache-2.0. MaterialCraft es © de sus autores (Storytold), MIT o Apache-2.0.
Este proyecto no está afiliado ni respaldado por MaterialCraft ni Storytold. Substance 3D Designer es una marca de Adobe.
