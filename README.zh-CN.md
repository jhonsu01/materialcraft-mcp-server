<p align="center"><img src="icon.png" width="120" alt="MaterialCraft Bridge 图标"></p>

<h1 align="center">MaterialCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <b>简体中文</b> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  让 Claude 用你电脑上安装的 <b>MaterialCraft</b> 制作 PBR 材质 — <b>Windows、macOS 和 Linux</b>：<br>
  由照片或数值生成材质，把 Substance Designer .sbs 包烘焙成贴图，导出可移植的 .mcmat 材质和 3D 渲染图。
</p>

---

## 为什么

[MaterialCraft](https://github.com/storytold/materialcraft) 是一款开源的、类似 Substance Designer 的节点式材质设计工具，带能打开 .sbs 包的无界面 CLI（`materialcraft-cli`）和 MCP 模式。这个 [Model Context Protocol](https://modelcontextprotocol.io) 服务器把它变成供 Claude 使用的**文件进 / 文件出工具**，你可以这样提问：

> *"把这张砖墙照片变成 PBR 材质并导出贴图。"*
> *"把这个 .sbs 烘焙成 2K PNG 贴图，粗糙度输入设为 0.3。"*
> *"做一个拉丝金材质并渲染在球体上。"*
> *"把这个文件夹里的每个 .sbs 转换为 .mcraft。"*

同系列项目： [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [figcraft-mcp-server](https://github.com/jhonsu01/figcraft-mcp-server), [anicraft-mcp-server](https://github.com/jhonsu01/anicraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server) 和 [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## 平台

| 系统 | 需要安装的 MaterialCraft 包 | 服务器自动查找的位置（无需配置） | 状态 |
| --- | --- | --- | --- |
| **Windows** 10/11（x64、x86、arm64） | MSI 或便携 zip | `C:\Program Files\MaterialCraft`、`%LOCALAPPDATA%\Programs\MaterialCraft`、`PATH` | ✅ 已验证（Windows 11） |
| **Linux**（x86_64、aarch64） | `.deb`、`.rpm` 或 `.tar.gz` | `/usr/bin`、`/usr/local/bin`、`/opt/materialcraft/bin`、`~/.local/bin`、`PATH` | ✅ 已验证（Debian 12，无界面） |
| **macOS** 11+（Apple 芯片和 Intel） | `.dmg`（应用）**加上** `materialcraft-cli-<版本>-macos-universal.zip` | `/Applications/MaterialCraft.app`、`/usr/local/bin`、`/opt/homebrew/bin`、`~/.local/bin`、`~/bin`、`PATH` | 🟡 已支持，尚未在 Mac 上测试 |

全部下载：[MaterialCraft 发布页](https://github.com/storytold/materialcraft/releases)（另有 FreeBSD 的 tar.gz，将 `MATERIALCRAFT_DIR` 指向它即可）。其他位置：设置 `MATERIALCRAFT_DIR`（文件夹、`.tar.gz` 根目录或 `MaterialCraft.app`）或 `MATERIALCRAFT_CLI`。

- **macOS：** DMG 只包含应用。解压单独的 `materialcraft-cli` zip，把 `materialcraft-cli` 移到 `/usr/local/bin`（或用 `MATERIALCRAFT_CLI` 指向它）。首次运行会联网检查 Apple 公证。
- **Linux：** AppImage 和 Flatpak 只包含应用，不含 `materialcraft-cli`；请使用 deb、rpm 或 tar.gz。若应用是 AppImage，请设置 `MATERIALCRAFT_APP`，以便 `open_in_materialcraft` 能启动它。在没有 GPU 的服务器上，已验证的环境安装了 `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`。

## 工作原理

| 组成部分 | 说明 |
| --- | --- |
| **MaterialCraft 引擎**（`materialcraft-cli mcp`） | MaterialCraft 自己的引擎：原子节点组成的图、.sbs 读写器、计算每个输出的烘焙器以及 3D 预览渲染器。每个任务都全新启动，被限制在私有临时文件夹中，绝不触及 MaterialCraft 应用。 |
| **MCP 服务器**（Node.js） | 9 个高级工具。由照片（颜色、高度、法线、粗糙度、环境光遮蔽）或数值构建 PBR 图，把包烘焙成贴图，并返回 3D 渲染图。 |

## 工具

| 工具 | 功能 |
| --- | --- |
| `create_material` | 由照片或纹理（基础色、按亮度生成高度、法线贴图、按色调生成粗糙度和环境光遮蔽）或数值（颜色、粗糙度、金属度）生成 PBR 材质；保存为贴图、.mcmat 和 .mcraft / .sbs |
| `cook_material` | 设置好公开输入的 .sbs 或 .mcraft 包 → 贴图（png、jpg、tga、exr，8 到 32 位）、.mcmat 或转换后的包 |
| `export_material` | 一个包、一组包或一个文件夹 → 贴图、.mcmat 或转换后的包 |
| `render_material` | 材质在球、圆角立方体、球体、平面或圆环上的图片 |
| `get_material_info` | 图、输出、公开输入、节点数、烘焙错误和导入警告 |
| `list_materialcraft_catalog` | 引擎命令、节点、3D 场景和格式 |
| `run_materialcraft_commands` | 在一个会话中运行任意引擎命令以及 `graph_new`、`node_add`、`node_connect`、`node_param`...（`$steps[N].字段` 引用），然后保存 |
| `open_in_materialcraft` | 在 MaterialCraft 应用中打开包 |
| `get_materialcraft_status` | 平台、安装、版本、命令和节点 |

| | |
| --- | --- |
| **读取** | .sbs、.mcraft；图片（png、jpg、tga、tif、bmp、webp、exr、hdr） |
| **写入** | 贴图（png、jpg、tga、bmp、webp、exr、hdr）、.mcmat、.mcraft、.sbs |

不支持的 .sbs 节点会作为占位符保留，并列在警告中。

## 示例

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

## 要求

- 带 `materialcraft-cli` 的 **MaterialCraft**（已用 **0.4.1** 测试）；见[平台](#平台)
- Node.js ≥ 20（通过 `.mcpb` 安装时由 Claude Desktop 自带）

## 安装

### Claude Desktop（推荐，所有平台）

1. 从[最新发布](https://github.com/jhonsu01/materialcraft-mcp-server/releases/latest)下载 `materialcraft-mcp-server.mcpb`。
2. 双击它（或拖入 Claude Desktop → *设置 → 扩展*），然后点击 **安装**。
3. 可选：如果 MaterialCraft 不在标准位置，在扩展设置中填写其文件夹或 `materialcraft-cli` 的路径。

### Claude Code 与 Cowork（插件）

添加插件市场 `jhonsu01/sunsam-plugins`（Claude Code 中：`/plugin marketplace add jhonsu01/sunsam-plugins`；Claude 应用中：*插件 → 添加 → 添加插件市场*），然后安装 **materialcraft-bridge**。

### Sunsam Code

从 [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) 插件市场安装 **MaterialCraft Bridge**，或把 `.mcpb` 拖到 *MCP → 安装扩展*。

### Codex（OpenAI）

**推荐 —— 插件市场（可获得更新）：** *插件 → 添加 → 添加插件市场*，来源 `jhonsu01/craft-marketplace`，引用 `main`，然后从 **Craft Bridges** 安装 **MaterialCraft Bridge**（[craft-marketplace](https://github.com/jhonsu01/craft-marketplace)）。刷新插件市场即可获得新版本。或者上传 zip（Codex 会把它保存在你的账户中，并拒绝同名的新版 zip）：

1. 从[最新发布](https://github.com/jhonsu01/materialcraft-mcp-server/releases/latest)下载 `materialcraft-mcp-server-<版本>-codex.zip`。
2. 在 Codex 中：*插件 → 添加 → 新插件*，选择该 zip，然后点击 **添加插件**。
3. Codex 用 `node` 启动服务器，因此 `PATH` 中必须有 Node.js ≥ 20。如果 MaterialCraft 不在标准位置，请把 `MATERIALCRAFT_DIR` 或 `MATERIALCRAFT_CLI` 设为系统环境变量（Codex 没有本地插件的设置表单）。

### DeepSeek Harness

1. *Plugins → Add plugin*，输入 `github:jhonsu01/craft-marketplace#path:/plugins/materialcraft-mcp-server`，点击 **Install**，再点击 **Enable now**。
2. Harness 用自带的 MCP 客户端和 `node`（`PATH` 中需有 Node.js ≥ 20）启动服务器；工具显示为 `mcp__materialcraft__<工具>`，输出文件显示为可在 Harness 中打开的卡片。
3. Harness 目前不会自动更新插件：要更新，请卸载插件后用同一地址重新安装。

### Claude Code / 其他 MCP 客户端

```bash
git clone https://github.com/jhonsu01/materialcraft-mcp-server.git
cd materialcraft-mcp-server
npm install
npm run build
```

Windows：

```bash
claude mcp add materialcraft -- node "%CD%\dist\bundle.cjs"
```

macOS / Linux：

```bash
claude mcp add materialcraft -- node "$PWD/dist/bundle.cjs"
```

## 配置

| 变量 | 含义 |
| --- | --- |
| `MATERIALCRAFT_DIR` | MaterialCraft 文件夹、其中某个可执行文件、`.tar.gz` 根目录（含 `bin/`）或 `MaterialCraft.app`。默认：自动检测 |
| `MATERIALCRAFT_CLI` | `materialcraft-cli` / `materialcraft-cli.exe` 的路径（优先于 `MATERIALCRAFT_DIR`） |
| `MATERIALCRAFT_APP` | 桌面应用在其他位置时的路径（例如 Linux 的 AppImage） |
| `MATERIALCRAFT_MCP_TIMEOUT` | 每次调用引擎的最长秒数（默认 3600） |

## 安全

- 除非设置 `overwrite: true`，否则**绝不覆盖**文件：在文件夹中会使用空闲的名称（`_2`），已存在的 `output_path` 会报错。输入文件只读；编辑后的文件只会另存为新副本（`_edited`）。
- 所有路径必须是绝对路径。引擎以无界面方式运行，每个任务都被限制在一个私有临时文件夹中（输入复制进去，输出移出来），绝不会触及 MaterialCraft 应用。
- 一切都在本地运行，不访问网络。每个任务使用独立引擎，运行在结束后会被删除的临时文件夹中。

## 开发

```bash
npm run build       # TypeScript + 单文件 bundle（dist/bundle.cjs）
npm test            # 单元测试（Windows、macOS 和 Linux 路径逻辑）
npm run test:e2e    # 20 项端到端检查，通过真实 MCP stdio 运行（合成的砖墙照片）
npm run pack:mcpb   # materialcraft-mcp-server.mcpb
npm run pack:codex  # Codex / DeepSeek Harness 插件 zip
```

在 Docker 中测试 Linux（先解压 `materialcraft-<版本>-linux-x86_64.tar.gz`）：

```bash
docker run --rm -v "$PWD:/work:ro" -v "/path/to/materialcraft-0.4.1-linux-x86_64:/opt/materialcraft:ro" -e MATERIALCRAFT_DIR=/opt/materialcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## 许可证

Apache-2.0。MaterialCraft 版权归其作者（Storytold）所有，采用 MIT 或 Apache-2.0。
本项目与 MaterialCraft 或 Storytold 无关，也未获其认可。Substance 3D Designer 是 Adobe 的商标。
