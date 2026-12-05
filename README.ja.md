<p align="center"><img src="icon.png" width="120" alt="MaterialCraft Bridge アイコン"></p>

<h1 align="center">MaterialCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <b>日本語</b> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  お使いのコンピューターにインストールされた <b>MaterialCraft</b> で Claude に PBR マテリアルを作らせます — <b>Windows、macOS、Linux</b>：<br>
  写真や数値からのマテリアル、テクスチャマップに計算した Substance Designer の .sbs パッケージ、持ち運べる .mcmat マテリアル、3D レンダリング。
</p>

---

## なぜ

[MaterialCraft](https://github.com/storytold/materialcraft) は Substance Designer クラスのオープンソースのノードベースのマテリアルデザイナーで、.sbs パッケージを開ける画面なしの CLI（`materialcraft-cli`）と MCP モードを備えています。この [Model Context Protocol](https://modelcontextprotocol.io) サーバーはそれを Claude 用の**ファイル入力 / ファイル出力ツール**にするので、次のように頼めます：

> *「このレンガの写真を PBR マテリアルにしてマップを書き出して。」*
> *「この .sbs をラフネス入力 0.3 で 2K の PNG マップに計算して。」*
> *「ブラッシュドゴールドのマテリアルを作って球にレンダリングして。」*
> *「このフォルダーの .sbs をすべて .mcraft に変換して。」*

姉妹プロジェクト： [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [figcraft-mcp-server](https://github.com/jhonsu01/figcraft-mcp-server), [anicraft-mcp-server](https://github.com/jhonsu01/anicraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server)、[audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## 対応プラットフォーム

| OS | インストールする MaterialCraft パッケージ | サーバーが探す場所（設定不要） | 状態 |
| --- | --- | --- | --- |
| **Windows** 10/11（x64、x86、arm64） | MSI またはポータブル zip | `C:\Program Files\MaterialCraft`、`%LOCALAPPDATA%\Programs\MaterialCraft`、`PATH` | ✅ 検証済み（Windows 11） |
| **Linux**（x86_64、aarch64） | `.deb`、`.rpm` または `.tar.gz` | `/usr/bin`、`/usr/local/bin`、`/opt/materialcraft/bin`、`~/.local/bin`、`PATH` | ✅ 検証済み（Debian 12、画面なし） |
| **macOS** 11+（Apple シリコンと Intel） | `.dmg`（アプリ）**に加えて** `materialcraft-cli-<バージョン>-macos-universal.zip` | `/Applications/MaterialCraft.app`、`/usr/local/bin`、`/opt/homebrew/bin`、`~/.local/bin`、`~/bin`、`PATH` | 🟡 対応済み、Mac では未検証 |

ダウンロード：[MaterialCraft のリリース](https://github.com/storytold/materialcraft/releases)（FreeBSD 用の tar.gz もあります。`MATERIALCRAFT_DIR` で指定してください）。それ以外の場所なら `MATERIALCRAFT_DIR`（フォルダー、`.tar.gz` のルート、`MaterialCraft.app`）または `MATERIALCRAFT_CLI` を設定します。

- **macOS：** DMG にはアプリしか入っていません。別配布の `materialcraft-cli` の zip を展開し、`materialcraft-cli` を `/usr/local/bin` に移動してください（または `MATERIALCRAFT_CLI` で指定）。初回起動時に Apple の公証がオンラインで確認されます。
- **Linux：** AppImage と Flatpak にはアプリしか入っておらず、`materialcraft-cli` は含まれません。deb、rpm、tar.gz を使ってください。アプリが AppImage の場合は、`open_in_materialcraft` が起動できるよう `MATERIALCRAFT_APP` を設定します。GPU のないサーバーでの検証環境では `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig` を使いました。

## 仕組み

| 構成要素 | 内容 |
| --- | --- |
| **MaterialCraft エンジン**（`materialcraft-cli mcp`） | MaterialCraft 自身のエンジン：アトミックノードのグラフ、.sbs の読み書き、各出力の計算、3D プレビューレンダラー。ジョブごとに新しく起動し、専用の一時フォルダーに閉じ込められ、MaterialCraft アプリには触れません。 |
| **MCP サーバー**（Node.js） | 9 個の高水準ツール。写真（色、高さ、ノーマル、ラフネス、アンビエントオクルージョン）または数値から PBR グラフを組み、パッケージをマップに計算し、3D レンダリングを返します。 |

## ツール

| ツール | 機能 |
| --- | --- |
| `create_material` | 写真やテクスチャ（ベースカラー、明るさからの高さ、ノーマルマップ、トーンからのラフネスとアンビエントオクルージョン）または数値（色、ラフネス、メタリック）から PBR マテリアル。マップ、.mcmat、.mcraft / .sbs で保存 |
| `cook_material` | 公開入力を設定した .sbs や .mcraft パッケージ → テクスチャマップ（png、jpg、tga、exr、8〜32 ビット）、.mcmat、または変換したパッケージ |
| `export_material` | パッケージ、リスト、フォルダー → マップ、.mcmat、変換したパッケージ |
| `render_material` | ボール、角丸立方体、球、平面、トーラス上のマテリアルの画像 |
| `get_material_info` | グラフ、出力、公開入力、ノード数、計算エラー、読み込みの警告 |
| `list_materialcraft_catalog` | エンジンのコマンド、ノード、3D シーン、形式 |
| `run_materialcraft_commands` | 任意のエンジンコマンドと `graph_new`、`node_add`、`node_connect`、`node_param`... を 1 セッションで実行（`$steps[N].フィールド` 参照）し、保存 |
| `open_in_materialcraft` | パッケージを MaterialCraft アプリで開く |
| `get_materialcraft_status` | プラットフォーム、インストール、バージョン、コマンド、ノード |

| | |
| --- | --- |
| **読み込み** | .sbs、.mcraft、画像（png、jpg、tga、tif、bmp、webp、exr、hdr） |
| **書き出し** | テクスチャマップ（png、jpg、tga、bmp、webp、exr、hdr）、.mcmat、.mcraft、.sbs |

対応していない .sbs ノードはプレースホルダーとして残り、警告に表示されます。

## 例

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

## 必要なもの

- `materialcraft-cli` 付きの **MaterialCraft**（**0.4.1** で検証）。[対応プラットフォーム](#対応プラットフォーム)を参照
- Node.js ≥ 20（`.mcpb` でインストールする場合は Claude Desktop に同梱）

## インストール

### Claude Desktop（推奨、全プラットフォーム）

1. [最新リリース](https://github.com/jhonsu01/materialcraft-mcp-server/releases/latest)から `materialcraft-mcp-server.mcpb` をダウンロードします。
2. ダブルクリック（または Claude Desktop → *設定 → 拡張機能* にドラッグ）して **インストール** をクリックします。
3. 任意：MaterialCraft が標準の場所にない場合は、拡張機能の設定でそのフォルダーか `materialcraft-cli` のパスを入力します。

### Claude Code と Cowork（プラグイン）

マーケットプレイス `jhonsu01/sunsam-plugins` を追加し（Claude Code では `/plugin marketplace add jhonsu01/sunsam-plugins`、Claude アプリでは *プラグイン → 追加 → マーケットプレイスを追加*）、**materialcraft-bridge** をインストールします。

### Sunsam Code

[Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) のマーケットプレイスから **MaterialCraft Bridge** をインストールするか、`.mcpb` を *MCP → 拡張機能をインストール* にドロップします。

### Codex（OpenAI）

**推奨 — マーケットプレイス（更新を受け取れます）：** *プラグイン → 追加 → マーケットプレイスを追加* で、ソースに `jhonsu01/craft-marketplace`、参照に `main` を指定し、**Craft Bridges** から **MaterialCraft Bridge** をインストールします（[craft-marketplace](https://github.com/jhonsu01/craft-marketplace)）。新しいバージョンはマーケットプレイスの更新で届きます。または zip をアップロードします（Codex はアカウントに保存し、同じ名前の新しい zip を拒否します）：

1. [最新リリース](https://github.com/jhonsu01/materialcraft-mcp-server/releases/latest)から `materialcraft-mcp-server-<バージョン>-codex.zip` をダウンロードします。
2. Codex で *プラグイン → 追加 → 新しいプラグイン* を開き、zip を選んで **プラグインを追加** をクリックします。
3. Codex はサーバーを `node` で起動するため、`PATH` に Node.js ≥ 20 が必要です。MaterialCraft が標準の場所にない場合は、`MATERIALCRAFT_DIR` または `MATERIALCRAFT_CLI` をシステムの環境変数として設定してください（Codex にはローカルプラグイン用の設定画面がありません）。

### DeepSeek Harness

1. *Plugins → Add plugin* で `github:jhonsu01/craft-marketplace#path:/plugins/materialcraft-mcp-server` を入力し、**Install**、続けて **Enable now** をクリックします。
2. Harness は独自の MCP クライアントと `node`（`PATH` に Node.js ≥ 20 が必要）でサーバーを起動します。ツールは `mcp__materialcraft__<ツール>` として表示され、出力ファイルは Harness で開けるカードになります。
3. Harness はまだプラグインを自動更新しません。更新するには、プラグインをアンインストールして同じアドレスで再インストールしてください。

### Claude Code / その他の MCP クライアント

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

## 設定

| 変数 | 意味 |
| --- | --- |
| `MATERIALCRAFT_DIR` | MaterialCraft のフォルダー、その実行ファイルのいずれか、`.tar.gz` のルート（`bin/` を含む）または `MaterialCraft.app`。既定：自動検出 |
| `MATERIALCRAFT_CLI` | `materialcraft-cli` / `materialcraft-cli.exe` のパス（`MATERIALCRAFT_DIR` より優先） |
| `MATERIALCRAFT_APP` | デスクトップアプリが別の場所にある場合のパス（例：Linux の AppImage） |
| `MATERIALCRAFT_MCP_TIMEOUT` | エンジン呼び出し 1 回あたりの最大秒数（既定 3600） |

## 安全性

- `overwrite: true` でない限りファイルは**上書きされません**：フォルダーでは空いている名前（`_2`）を使い、既存の `output_path` はエラーになります。入力は読み取るだけで、編集したファイルは新しいコピー（`_edited`）としてのみ保存されます。
- パスはすべて絶対パスで指定します。エンジンは画面なしで動き、ジョブごとの専用一時フォルダーに閉じ込められ（入力はそこへコピーし、出力はそこから移動）、MaterialCraft アプリには一切触れません。
- すべてローカルで実行され、ネットワークにはアクセスしません。ジョブごとに専用のエンジンを一時フォルダーで動かし、最後に削除します。

## 開発

```bash
npm run build       # TypeScript + 単一ファイルのバンドル（dist/bundle.cjs）
npm test            # ユニットテスト（Windows、macOS、Linux のパス処理）
npm run test:e2e    # 実際の MCP stdio による 25 のエンドツーエンドチェック（合成したレンガの写真）
npm run pack:mcpb   # materialcraft-mcp-server.mcpb
npm run pack:codex  # Codex / DeepSeek Harness 用プラグイン zip
```

Docker での Linux テスト（先に `materialcraft-<バージョン>-linux-x86_64.tar.gz` を展開）：

```bash
docker run --rm -v "$PWD:/work:ro" -v "/path/to/materialcraft-0.4.1-linux-x86_64:/opt/materialcraft:ro" -e MATERIALCRAFT_DIR=/opt/materialcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## ライセンス

Apache-2.0。MaterialCraft の著作権はその作者（Storytold）に帰属し、MIT または Apache-2.0 で提供されています。
本プロジェクトは MaterialCraft および Storytold とは無関係であり、承認も受けていません。Substance 3D Designer は Adobe の商標です。
