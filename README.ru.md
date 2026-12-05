<p align="center"><img src="icon.png" width="120" alt="Значок MaterialCraft Bridge"></p>

<h1 align="center">MaterialCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <b>Русский</b> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Пусть Claude создаёт PBR-материалы в <b>MaterialCraft</b>, установленном на вашем компьютере, — <b>Windows, macOS и Linux</b>:<br>
  материалы из фотографии или из значений, пакеты .sbs из Substance Designer, просчитанные в текстурные карты, переносимые материалы .mcmat и 3D-рендеры.
</p>

---

## Зачем

[MaterialCraft](https://github.com/storytold/materialcraft) — открытый нодовый редактор материалов в духе Substance Designer с CLI без интерфейса (`materialcraft-cli`), который открывает пакеты .sbs, и режимом MCP. Этот сервер [Model Context Protocol](https://modelcontextprotocol.io) превращает его в **инструменты «файл на входе — файл на выходе»** для Claude, чтобы можно было попросить:

> *«Сделай из этой фотографии кирпича PBR-материал и экспортируй карты».*
> *«Просчитай этот .sbs в PNG-карты 2K со входом шероховатости 0,3».*
> *«Сделай материал шлифованного золота и отрендери его на сфере».*
> *«Конвертируй каждый .sbs в этой папке в .mcraft».*

Родственные проекты: [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [figcraft-mcp-server](https://github.com/jhonsu01/figcraft-mcp-server), [anicraft-mcp-server](https://github.com/jhonsu01/anicraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server) и [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Платформы

| ОС | Какой пакет MaterialCraft установить | Где сервер его находит (без настройки) | Статус |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI или переносной zip | `C:\Program Files\MaterialCraft`, `C:\Program Files\ArtCraft\MaterialCraft`, `%LOCALAPPDATA%\Programs\MaterialCraft`, `PATH` | ✅ Проверено (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` или `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/materialcraft/bin`, `~/.local/bin`, `PATH` | ✅ Проверено (Debian 12, без графики) |
| **macOS** 11+ (Apple silicon и Intel) | `.dmg` (приложение) **плюс** `materialcraft-cli-<версия>-macos-universal.zip` | `/Applications/MaterialCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Поддерживается, на Mac ещё не проверено |

Все загрузки: [релизы MaterialCraft](https://github.com/storytold/materialcraft/releases) (есть и tar.gz для FreeBSD — укажите его в `MATERIALCRAFT_DIR`). В любом другом месте задайте `MATERIALCRAFT_DIR` (папка, корень `.tar.gz` или `MaterialCraft.app`) или `MATERIALCRAFT_CLI`.

- **macOS:** в DMG только само приложение. Распакуйте отдельный zip с `materialcraft-cli` и переместите `materialcraft-cli` в `/usr/local/bin` (или укажите его в `MATERIALCRAFT_CLI`). При первом запуске нотаризация Apple проверяется через интернет.
- **Linux:** AppImage и Flatpak содержат только приложение, без `materialcraft-cli`; используйте deb, rpm или tar.gz. Для приложения в AppImage задайте `MATERIALCRAFT_APP`, чтобы `open_in_materialcraft` мог его запустить. На сервере без GPU в проверенной конфигурации использовались `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`.

## Как это работает

| Часть | Что это |
| --- | --- |
| **Движок MaterialCraft** (`materialcraft-cli mcp`) | Собственный движок MaterialCraft: графы из атомарных нод, чтение и запись .sbs, просчёт каждого выхода и 3D-рендер предпросмотра. Запускается заново для каждой задачи, ограничен отдельной временной папкой и никогда не трогает приложение MaterialCraft. |
| **MCP-сервер** (Node.js) | 9 высокоуровневых инструментов. Строит PBR-граф из фотографии (цвет, высота, нормаль, шероховатость, ambient occlusion) или из значений, просчитывает пакеты в карты и возвращает 3D-рендер. |

## Инструменты

| Инструмент | Что делает |
| --- | --- |
| `create_material` | PBR-материал из фотографии или текстуры (базовый цвет, высота по яркости, карта нормалей, шероховатость и ambient occlusion по тонам) или из значений (цвет, шероховатость, металличность); сохраняется как карты, .mcmat и .mcraft / .sbs |
| `cook_material` | Пакет .sbs или .mcraft с заданными открытыми входами → текстурные карты (png, jpg, tga, exr, от 8 до 32 бит), .mcmat или конвертированный пакет |
| `export_material` | Пакет, список или папка → карты, .mcmat или конвертированные пакеты |
| `render_material` | Изображения материала на шаре, скруглённом кубе, сфере, плоскости или торе |
| `get_material_info` | Графы, выходы, открытые входы, число нод, ошибки просчёта и предупреждения импорта |
| `list_materialcraft_catalog` | Команды движка, ноды, 3D-сцены и форматы |
| `run_materialcraft_commands` | Любые команды движка плюс `graph_new`, `node_add`, `node_connect`, `node_param`... в одном сеансе (ссылки `$steps[N].поле`), затем сохранение |
| `open_in_materialcraft` | Открывает пакеты в приложении MaterialCraft |
| `get_materialcraft_status` | Платформа, установка, версия, команды и ноды |

| | |
| --- | --- |
| **Читает** | .sbs, .mcraft; изображения (png, jpg, tga, tif, bmp, webp, exr, hdr) |
| **Пишет** | текстурные карты (png, jpg, tga, bmp, webp, exr, hdr), .mcmat, .mcraft, .sbs |

Неподдерживаемые ноды .sbs сохраняются как заглушки и перечисляются в предупреждениях.

## Пример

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

## Требования

- **MaterialCraft** с `materialcraft-cli` (проверено на **0.4.1**); см. [Платформы](#платформы)
- Node.js ≥ 20 (входит в Claude Desktop при установке `.mcpb`)

## Установка

### Claude Desktop (рекомендуется, все платформы)

1. Скачайте `materialcraft-mcp-server.mcpb` из [последнего релиза](https://github.com/jhonsu01/materialcraft-mcp-server/releases/latest).
2. Дважды щёлкните по файлу (или перетащите его в Claude Desktop → *Настройки → Расширения*) и нажмите **Установить**.
3. По желанию: если MaterialCraft установлен не в стандартное место, укажите его папку или путь к `materialcraft-cli` в настройках расширения.

### Claude Code и Cowork (плагин)

Добавьте маркетплейс `jhonsu01/sunsam-plugins` (в Claude Code: `/plugin marketplace add jhonsu01/sunsam-plugins`; в приложении Claude: *Plugins → Add → Add marketplace*) и установите **materialcraft-bridge**.

### Sunsam Code

Установите **MaterialCraft Bridge** из маркетплейса [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) или перетащите `.mcpb` в *MCP → Установить расширение*.

### Codex (OpenAI)

**Рекомендуется — маркетплейс (получает обновления):** *Плагины → Добавить → Добавить маркетплейс*, источник `jhonsu01/craft-marketplace`, ссылка `main`, затем установите **MaterialCraft Bridge** из **Craft Bridges** ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). Новые версии приходят при обновлении маркетплейса. Или загрузите zip (Codex сохранит его в вашей учётной записи и отклонит более новый zip с тем же именем):

1. Скачайте `materialcraft-mcp-server-<версия>-codex.zip` из [последнего релиза](https://github.com/jhonsu01/materialcraft-mcp-server/releases/latest).
2. В Codex: *Плагины → Добавить → Новый плагин*, выберите zip и нажмите **Добавить плагин**.
3. Codex запускает сервер через `node`, поэтому Node.js ≥ 20 должен быть в `PATH`. Если MaterialCraft установлен не в стандартное место, задайте `MATERIALCRAFT_DIR` или `MATERIALCRAFT_CLI` как системные переменные окружения (у Codex нет формы настроек для локальных плагинов).

### DeepSeek Harness

1. *Plugins → Add plugin*, введите `github:jhonsu01/craft-marketplace#path:/plugins/materialcraft-mcp-server` и нажмите **Install**, затем **Enable now**.
2. Harness запускает сервер через свой MCP-клиент и `node` (Node.js ≥ 20 в `PATH`); инструменты появляются как `mcp__materialcraft__<инструмент>`, а выходные файлы — как карточки, которые открываются в Harness.
3. Harness пока не обновляет плагины сам: чтобы обновить, удалите плагин и установите его снова по тому же адресу.

### Claude Code / другие MCP-клиенты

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

## Настройка

| Переменная | Значение |
| --- | --- |
| `MATERIALCRAFT_DIR` | Папка MaterialCraft, один из его исполняемых файлов, корень `.tar.gz` (с `bin/`) или `MaterialCraft.app`. По умолчанию: автоопределение |
| `MATERIALCRAFT_CLI` | Путь к `materialcraft-cli` / `materialcraft-cli.exe` (важнее, чем `MATERIALCRAFT_DIR`) |
| `MATERIALCRAFT_APP` | Путь к настольному приложению, если оно лежит в другом месте (например, AppImage в Linux) |
| `MATERIALCRAFT_MCP_TIMEOUT` | Максимум секунд на один вызов движка (по умолчанию 3600) |

## Безопасность

- Файлы **никогда не перезаписываются** без `overwrite: true`: в папках берётся свободное имя (`_2`), а существующий `output_path` — ошибка. Входные файлы только читаются; изменённый файл сохраняется только как новая копия (`_edited`).
- Все пути должны быть абсолютными. Движок работает без интерфейса, ограниченный отдельной временной папкой для каждой задачи (входные файлы копируются туда, результаты переносятся оттуда), и никогда не трогает приложение MaterialCraft.
- Всё выполняется локально, без доступа к сети. Каждая задача использует отдельный движок во временной папке, которая удаляется в конце.

## Разработка

```bash
npm run build       # TypeScript + бандл в одном файле (dist/bundle.cjs)
npm test            # модульные тесты (логика путей Windows, macOS и Linux)
npm run test:e2e    # 20 сквозных проверок через настоящий MCP stdio (синтетическая фотография кирпича)
npm run pack:mcpb   # materialcraft-mcp-server.mcpb
npm run pack:codex  # zip плагина для Codex / DeepSeek Harness
```

Проверка Linux в Docker (сначала распакуйте `materialcraft-<версия>-linux-x86_64.tar.gz`):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/путь/к/materialcraft-0.4.1-linux-x86_64:/opt/materialcraft:ro" -e MATERIALCRAFT_DIR=/opt/materialcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## Лицензия

Apache-2.0. MaterialCraft © его авторы (Storytold), MIT или Apache-2.0.
Этот проект не связан с MaterialCraft или Storytold и не одобрен ими. Substance 3D Designer — товарный знак Adobe.
