<p align="center"><img src="icon.png" width="120" alt="MaterialCraft Bridge 아이콘"></p>

<h1 align="center">MaterialCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <b>한국어</b>
</p>

<p align="center">
  컴퓨터에 설치된 <b>MaterialCraft</b>로 Claude가 PBR 머티리얼을 만들게 하세요 — <b>Windows, macOS, Linux</b>:<br>
  사진이나 값으로 만드는 머티리얼, 텍스처 맵으로 계산한 Substance Designer .sbs 패키지, 휴대 가능한 .mcmat 머티리얼, 3D 렌더링.
</p>

---

## 왜 필요한가

[MaterialCraft](https://github.com/storytold/materialcraft)는 Substance Designer급 오픈 소스 노드 기반 머티리얼 디자이너로, .sbs 패키지를 여는 화면 없는 CLI(`materialcraft-cli`)와 MCP 모드를 갖추고 있습니다. 이 [Model Context Protocol](https://modelcontextprotocol.io) 서버는 이를 Claude용 **파일 입력 / 파일 출력 도구**로 바꿔 다음과 같이 요청할 수 있게 합니다:

> *"이 벽돌 사진을 PBR 머티리얼로 만들고 맵을 내보내 줘."*
> *"이 .sbs를 거칠기 입력 0.3으로 2K PNG 맵으로 계산해 줘."*
> *"브러시드 골드 머티리얼을 만들어 구에 렌더링해 줘."*
> *"이 폴더의 모든 .sbs를 .mcraft로 변환해 줘."*

형제 프로젝트: [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [figcraft-mcp-server](https://github.com/jhonsu01/figcraft-mcp-server), [anicraft-mcp-server](https://github.com/jhonsu01/anicraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server), [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## 플랫폼

| OS | 설치할 MaterialCraft 패키지 | 서버가 찾는 위치(설정 불필요) | 상태 |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI 또는 포터블 zip | `C:\Program Files\MaterialCraft`, `C:\Program Files\ArtCraft\MaterialCraft`, `%LOCALAPPDATA%\Programs\MaterialCraft`, `PATH` | ✅ 검증됨 (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` 또는 `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/materialcraft/bin`, `~/.local/bin`, `PATH` | ✅ 검증됨 (Debian 12, 화면 없음) |
| **macOS** 11+ (Apple 실리콘 및 Intel) | `.dmg`(앱) **와 함께** `materialcraft-cli-<버전>-macos-universal.zip` | `/Applications/MaterialCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 지원됨, Mac에서는 아직 미검증 |

모든 다운로드: [MaterialCraft 릴리스](https://github.com/storytold/materialcraft/releases) (FreeBSD용 tar.gz도 있습니다. `MATERIALCRAFT_DIR`로 지정하세요). 다른 위치라면 `MATERIALCRAFT_DIR`(폴더, `.tar.gz` 루트 또는 `MaterialCraft.app`)이나 `MATERIALCRAFT_CLI`를 설정하세요.

- **macOS:** DMG에는 앱만 들어 있습니다. 별도의 `materialcraft-cli` zip을 풀고 `materialcraft-cli`를 `/usr/local/bin`으로 옮기세요(또는 `MATERIALCRAFT_CLI`로 지정). 처음 실행할 때 Apple 공증을 온라인으로 확인합니다.
- **Linux:** AppImage와 Flatpak에는 앱만 있고 `materialcraft-cli`는 없습니다. deb, rpm 또는 tar.gz를 사용하세요. 앱이 AppImage라면 `open_in_materialcraft`가 실행할 수 있도록 `MATERIALCRAFT_APP`을 설정하세요. GPU가 없는 서버에서 검증한 환경은 `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`를 사용했습니다.

## 작동 방식

| 구성 요소 | 설명 |
| --- | --- |
| **MaterialCraft 엔진**(`materialcraft-cli mcp`) | MaterialCraft 자체 엔진: 원자 노드 그래프, .sbs 읽기와 쓰기, 각 출력 계산, 3D 미리보기 렌더러. 작업마다 새로 시작하고 전용 임시 폴더에 갇혀 있으며 MaterialCraft 앱은 건드리지 않습니다. |
| **MCP 서버**(Node.js) | 고수준 도구 9개. 사진(색, 높이, 노멀, 거칠기, 앰비언트 오클루전)이나 값으로 PBR 그래프를 만들고, 패키지를 맵으로 계산하며, 3D 렌더링을 돌려줍니다. |

## 도구

| 도구 | 기능 |
| --- | --- |
| `create_material` | 사진이나 텍스처(기본색, 밝기로 만든 높이, 노멀 맵, 톤으로 만든 거칠기와 앰비언트 오클루전) 또는 값(색, 거칠기, 금속성)으로 만드는 PBR 머티리얼. 맵, .mcmat, .mcraft / .sbs로 저장 |
| `cook_material` | 공개 입력을 설정한 .sbs 또는 .mcraft 패키지 → 텍스처 맵(png, jpg, tga, exr, 8~32비트), .mcmat 또는 변환된 패키지 |
| `export_material` | 패키지 하나, 목록 또는 폴더 → 맵, .mcmat 또는 변환된 패키지 |
| `render_material` | 공, 둥근 정육면체, 구, 평면, 토러스 위 머티리얼 이미지 |
| `get_material_info` | 그래프, 출력, 공개 입력, 노드 수, 계산 오류, 가져오기 경고 |
| `list_materialcraft_catalog` | 엔진 명령, 노드, 3D 장면, 형식 |
| `run_materialcraft_commands` | 한 세션에서 모든 엔진 명령과 `graph_new`, `node_add`, `node_connect`, `node_param`... 실행(`$steps[N].필드` 참조) 후 저장 |
| `open_in_materialcraft` | MaterialCraft 앱에서 패키지 열기 |
| `get_materialcraft_status` | 플랫폼, 설치, 버전, 명령, 노드 |

| | |
| --- | --- |
| **읽기** | .sbs, .mcraft, 이미지(png, jpg, tga, tif, bmp, webp, exr, hdr) |
| **쓰기** | 텍스처 맵(png, jpg, tga, bmp, webp, exr, hdr), .mcmat, .mcraft, .sbs |

지원되지 않는 .sbs 노드는 자리 표시자로 남고 경고에 표시됩니다.

## 예시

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

## 요구 사항

- `materialcraft-cli`가 포함된 **MaterialCraft**(**0.4.1**으로 검증), [플랫폼](#플랫폼) 참고
- Node.js ≥ 20 (`.mcpb`로 설치할 때는 Claude Desktop에 포함)

## 설치

### Claude Desktop (권장, 모든 플랫폼)

1. [최신 릴리스](https://github.com/jhonsu01/materialcraft-mcp-server/releases/latest)에서 `materialcraft-mcp-server.mcpb`를 내려받습니다.
2. 두 번 클릭하거나 Claude Desktop → *설정 → 확장 프로그램*으로 끌어다 놓고 **설치**를 누릅니다.
3. 선택: MaterialCraft가 표준 위치에 없다면 확장 프로그램 설정에서 해당 폴더나 `materialcraft-cli` 경로를 입력합니다.

### Claude Code 및 Cowork(플러그인)

마켓플레이스 `jhonsu01/sunsam-plugins`를 추가하고(Claude Code: `/plugin marketplace add jhonsu01/sunsam-plugins`, Claude 앱: *플러그인 → 추가 → 마켓플레이스 추가*) **materialcraft-bridge**를 설치합니다.

### Sunsam Code

[Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) 마켓플레이스에서 **MaterialCraft Bridge**를 설치하거나 `.mcpb`를 *MCP → 확장 프로그램 설치*에 끌어다 놓으세요.

### Codex (OpenAI)

**권장 — 마켓플레이스(업데이트 받음):** *플러그인 → 추가 → 마켓플레이스 추가*에서 소스 `jhonsu01/craft-marketplace`, 참조 `main`을 지정한 뒤 **Craft Bridges**에서 **MaterialCraft Bridge**를 설치합니다([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). 마켓플레이스를 새로 고치면 새 버전이 설치됩니다. 또는 zip을 업로드합니다(Codex는 계정에 저장하고 같은 이름의 새 zip은 거부합니다):

1. [최신 릴리스](https://github.com/jhonsu01/materialcraft-mcp-server/releases/latest)에서 `materialcraft-mcp-server-<버전>-codex.zip`을 내려받습니다.
2. Codex에서 *플러그인 → 추가 → 새 플러그인*을 열고 zip을 선택한 뒤 **플러그인 추가**를 누릅니다.
3. Codex는 `node`로 서버를 시작하므로 `PATH`에 Node.js ≥ 20이 있어야 합니다. MaterialCraft가 표준 위치에 없다면 `MATERIALCRAFT_DIR` 또는 `MATERIALCRAFT_CLI`를 시스템 환경 변수로 설정하세요(Codex에는 로컬 플러그인용 설정 화면이 없습니다).

### DeepSeek Harness

1. *Plugins → Add plugin*에서 `github:jhonsu01/craft-marketplace#path:/plugins/materialcraft-mcp-server`를 입력하고 **Install**, 이어서 **Enable now**를 누릅니다.
2. Harness는 자체 MCP 클라이언트와 `node`(`PATH`에 Node.js ≥ 20 필요)로 서버를 시작합니다. 도구는 `mcp__materialcraft__<도구>`로 표시되고, 출력 파일은 Harness에서 열리는 카드로 표시됩니다.
3. Harness는 아직 플러그인을 자동으로 업데이트하지 않습니다. 업데이트하려면 플러그인을 제거한 뒤 같은 주소로 다시 설치하세요.

### Claude Code / 기타 MCP 클라이언트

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

## 설정

| 변수 | 의미 |
| --- | --- |
| `MATERIALCRAFT_DIR` | MaterialCraft 폴더, 그 안의 실행 파일, `.tar.gz` 루트(`bin/` 포함) 또는 `MaterialCraft.app`. 기본값: 자동 감지 |
| `MATERIALCRAFT_CLI` | `materialcraft-cli` / `materialcraft-cli.exe` 경로(`MATERIALCRAFT_DIR`보다 우선) |
| `MATERIALCRAFT_APP` | 데스크톱 앱이 다른 곳에 있을 때의 경로(예: Linux AppImage) |
| `MATERIALCRAFT_MCP_TIMEOUT` | 엔진 호출당 최대 초(기본값 3600) |

## 안전

- `overwrite: true`가 아니면 파일을 **절대 덮어쓰지 않습니다**: 폴더에서는 빈 이름(`_2`)을 쓰고, 이미 있는 `output_path`는 오류입니다. 입력 파일은 읽기만 하며, 편집한 파일은 새 사본(`_edited`)으로만 저장됩니다.
- 모든 경로는 절대 경로여야 합니다. 엔진은 화면 없이 실행되며 작업마다 전용 임시 폴더에 갇혀 있고(입력은 그 안으로 복사, 출력은 밖으로 이동), MaterialCraft 앱은 절대 건드리지 않습니다.
- 모든 작업은 네트워크 접근 없이 로컬에서 실행됩니다. 작업마다 임시 폴더에서 전용 엔진을 사용하고, 끝나면 폴더를 삭제합니다.

## 개발

```bash
npm run build       # TypeScript + 단일 파일 번들(dist/bundle.cjs)
npm test            # 단위 테스트(Windows, macOS, Linux 경로 처리)
npm run test:e2e    # 실제 MCP stdio로 25개 엔드투엔드 검사(합성 벽돌 사진)
npm run pack:mcpb   # materialcraft-mcp-server.mcpb
npm run pack:codex  # Codex / DeepSeek Harness 플러그인 zip
```

Docker에서 Linux 테스트(먼저 `materialcraft-<버전>-linux-x86_64.tar.gz`를 풀어 두세요):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/path/to/materialcraft-0.4.1-linux-x86_64:/opt/materialcraft:ro" -e MATERIALCRAFT_DIR=/opt/materialcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## 라이선스

Apache-2.0. MaterialCraft의 저작권은 저작자(Storytold)에게 있으며 MIT 또는 Apache-2.0으로 제공됩니다.
이 프로젝트는 MaterialCraft 또는 Storytold와 관련이 없으며 이들의 보증을 받지 않았습니다. Word는 Microsoft의 상표입니다.
