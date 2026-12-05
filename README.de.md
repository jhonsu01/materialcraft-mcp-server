<p align="center"><img src="icon.png" width="120" alt="MaterialCraft-Bridge-Symbol"></p>

<h1 align="center">MaterialCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <b>Deutsch</b> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Lassen Sie Claude PBR-Materialien mit dem auf Ihrem Rechner installierten <b>MaterialCraft</b> erstellen — <b>Windows, macOS und Linux</b>:<br>
  Materialien aus einem Foto oder aus Werten, zu Texture-Maps berechnete Substance-Designer-.sbs-Pakete, portable .mcmat-Materialien und 3D-Renderings.
</p>

---

## Warum

[MaterialCraft](https://github.com/storytold/materialcraft) ist ein quelloffener knotenbasierter Materialdesigner im Stil von Substance Designer mit einer CLI ohne Oberfläche (`materialcraft-cli`), die .sbs-Pakete öffnet, und einem MCP-Modus. Dieser [Model Context Protocol](https://modelcontextprotocol.io)-Server macht daraus **Werkzeuge mit Datei als Ein- und Ausgabe** für Claude, sodass Sie etwa bitten können:

> *„Mach aus diesem Ziegelfoto ein PBR-Material und exportiere die Maps.“*
> *„Berechne diese .sbs als 2K-PNG-Maps mit dem Rauheitseingang auf 0,3.“*
> *„Erstelle ein gebürstetes Goldmaterial und rendere es auf einer Kugel.“*
> *„Konvertiere jede .sbs in diesem Ordner in .mcraft.“*

Geschwister von [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [figcraft-mcp-server](https://github.com/jhonsu01/figcraft-mcp-server), [anicraft-mcp-server](https://github.com/jhonsu01/anicraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server) und [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Plattformen

| Betriebssystem | Zu installierendes MaterialCraft-Paket | Wo der Server es findet (ohne Einrichtung) | Status |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI oder portables Zip | `C:\Program Files\MaterialCraft`, `C:\Program Files\ArtCraft\MaterialCraft`, `%LOCALAPPDATA%\Programs\MaterialCraft`, `PATH` | ✅ Geprüft (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` oder `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/materialcraft/bin`, `~/.local/bin`, `PATH` | ✅ Geprüft (Debian 12, ohne Oberfläche) |
| **macOS** 11+ (Apple Silicon und Intel) | `.dmg` (die App) **plus** `materialcraft-cli-<version>-macos-universal.zip` | `/Applications/MaterialCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Unterstützt, noch nicht auf einem Mac getestet |

Alle Downloads: [MaterialCraft-Releases](https://github.com/storytold/materialcraft/releases) (es gibt auch ein FreeBSD-tar.gz; setzen Sie `MATERIALCRAFT_DIR` darauf). An jedem anderen Ort: `MATERIALCRAFT_DIR` (Ordner, `.tar.gz`-Wurzel oder `MaterialCraft.app`) oder `MATERIALCRAFT_CLI` setzen.

- **macOS:** Das DMG enthält nur die App. Entpacken Sie das separate `materialcraft-cli`-Zip und verschieben Sie `materialcraft-cli` nach `/usr/local/bin` (oder setzen Sie `MATERIALCRAFT_CLI` darauf). Beim ersten Start wird Apples Notarisierung online geprüft.
- **Linux:** AppImage und Flatpak enthalten nur die App, nicht `materialcraft-cli`; verwenden Sie deb, rpm oder tar.gz. Für eine AppImage-App setzen Sie `MATERIALCRAFT_APP`, damit `open_in_materialcraft` sie starten kann. Auf einem Server ohne GPU nutzte die geprüfte Einrichtung `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`.

## Funktionsweise

| Teil | Was es ist |
| --- | --- |
| **MaterialCraft-Engine** (`materialcraft-cli mcp`) | Die eigene Engine von MaterialCraft: Graphen aus atomaren Knoten, .sbs-Leser und -Schreiber, die Berechnung jeder Ausgabe und der 3D-Vorschau-Renderer. Für jeden Auftrag neu gestartet, auf einen privaten temporären Ordner beschränkt, und sie berührt nie die MaterialCraft-App. |
| **MCP-Server** (Node.js) | 9 Werkzeuge auf hoher Ebene. Baut einen PBR-Graphen aus einem Foto (Farbe, Höhe, Normale, Rauheit, Ambient Occlusion) oder aus Werten, berechnet Pakete zu Maps und liefert ein 3D-Rendering. |

## Werkzeuge

| Werkzeug | Was es tut |
| --- | --- |
| `create_material` | Ein PBR-Material aus einem Foto oder einer Textur (Grundfarbe, Höhe aus der Helligkeit, eine Normal-Map, Rauheit und Ambient Occlusion aus den Tönen) oder aus Werten (Farbe, Rauheit, Metall); gespeichert als Maps, .mcmat und .mcraft / .sbs |
| `cook_material` | Ein .sbs- oder .mcraft-Paket mit gesetzten offengelegten Eingängen → Texture-Maps (png, jpg, tga, exr, 8 bis 32 Bit), .mcmat oder ein konvertiertes Paket |
| `export_material` | Ein Paket, eine Liste oder ein Ordner → Maps, .mcmat oder konvertierte Pakete |
| `render_material` | Bilder eines Materials auf Kugel, abgerundetem Würfel, Sphäre, Ebene oder Torus |
| `get_material_info` | Graphen, Ausgaben, offengelegte Eingänge, Knotenzahl, Berechnungsfehler und Importwarnungen |
| `list_materialcraft_catalog` | Engine-Befehle, Knoten, 3D-Szenen und Formate |
| `run_materialcraft_commands` | Beliebige Engine-Befehle plus `graph_new`, `node_add`, `node_connect`, `node_param`... in einer Sitzung (Verweise `$steps[N].feld`), danach speichern |
| `open_in_materialcraft` | Öffnet Pakete in der MaterialCraft-App |
| `get_materialcraft_status` | Plattform, Installation, Version, Befehle und Knoten |

| | |
| --- | --- |
| **Liest** | .sbs, .mcraft; Bilder (png, jpg, tga, tif, bmp, webp, exr, hdr) |
| **Schreibt** | Texture-Maps (png, jpg, tga, bmp, webp, exr, hdr), .mcmat, .mcraft, .sbs |

Nicht unterstützte .sbs-Knoten bleiben als Platzhalter erhalten und stehen in den Warnungen.

## Beispiel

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

## Voraussetzungen

- **MaterialCraft** mit `materialcraft-cli` (getestet mit **0.4.1**); siehe [Plattformen](#plattformen)
- Node.js ≥ 20 (bei `.mcpb`-Installationen in Claude Desktop enthalten)

## Installation

### Claude Desktop (empfohlen, alle Plattformen)

1. Laden Sie `materialcraft-mcp-server.mcpb` aus dem [neuesten Release](https://github.com/jhonsu01/materialcraft-mcp-server/releases/latest) herunter.
2. Doppelklicken Sie darauf (oder ziehen Sie sie in Claude Desktop → *Einstellungen → Erweiterungen*) und klicken Sie auf **Installieren**.
3. Optional: Liegt MaterialCraft nicht an einem Standardort, geben Sie in den Einstellungen der Erweiterung den Ordner oder den Pfad zu `materialcraft-cli` an.

### Claude Code und Cowork (Plugin)

Fügen Sie den Marketplace `jhonsu01/sunsam-plugins` hinzu (in Claude Code: `/plugin marketplace add jhonsu01/sunsam-plugins`; in der Claude-App: *Plugins → Hinzufügen → Marketplace hinzufügen*) und installieren Sie **materialcraft-bridge**.

### Sunsam Code

Installiere **MaterialCraft Bridge** aus dem Marketplace von [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) oder zieh die `.mcpb` in *MCP → Erweiterung installieren*.

### Codex (OpenAI)

**Empfohlen — der Marketplace (erhält Updates):** *Plugins → Hinzufügen → Marketplace hinzufügen*, Quelle `jhonsu01/craft-marketplace`, Referenz `main`, dann **MaterialCraft Bridge** aus **Craft Bridges** installieren ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). Neue Versionen kommen durch Aktualisieren des Marketplace. Oder das Zip hochladen (Codex speichert es in Ihrem Konto und lehnt ein neueres Zip mit demselben Namen ab):

1. Laden Sie `materialcraft-mcp-server-<version>-codex.zip` aus dem [neuesten Release](https://github.com/jhonsu01/materialcraft-mcp-server/releases/latest) herunter.
2. In Codex: *Plugins → Hinzufügen → Neues Plugin*, das Zip wählen und auf **Plugin hinzufügen** klicken.
3. Codex startet den Server mit `node`, daher muss Node.js ≥ 20 im `PATH` liegen. Liegt MaterialCraft nicht an einem Standardort, setzen Sie `MATERIALCRAFT_DIR` oder `MATERIALCRAFT_CLI` als Systemumgebungsvariablen (Codex hat für lokale Plugins kein Einstellungsformular).

### DeepSeek Harness

1. *Plugins → Add plugin*, `github:jhonsu01/craft-marketplace#path:/plugins/materialcraft-mcp-server` eingeben, auf **Install** und dann auf **Enable now** klicken.
2. Harness startet den Server mit seinem eigenen MCP-Client und `node` (Node.js ≥ 20 im `PATH`); die Werkzeuge erscheinen als `mcp__materialcraft__<werkzeug>`, die Ausgabedateien als Karten, die sich in Harness öffnen.
3. Harness aktualisiert Plugins noch nicht selbst: Zum Aktualisieren das Plugin deinstallieren und mit derselben Adresse neu installieren.

### Claude Code / andere MCP-Clients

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

## Konfiguration

| Variable | Bedeutung |
| --- | --- |
| `MATERIALCRAFT_DIR` | MaterialCraft-Ordner, eine seiner ausführbaren Dateien, eine `.tar.gz`-Wurzel (mit `bin/`) oder `MaterialCraft.app`. Standard: automatische Erkennung |
| `MATERIALCRAFT_CLI` | Pfad zu `materialcraft-cli` / `materialcraft-cli.exe` (hat Vorrang vor `MATERIALCRAFT_DIR`) |
| `MATERIALCRAFT_APP` | Pfad der Desktop-App, wenn sie woanders liegt (z. B. ein Linux-AppImage) |
| `MATERIALCRAFT_MCP_TIMEOUT` | Maximale Sekunden pro Engine-Aufruf (Standard 3600) |

## Sicherheit

- Dateien werden **nie überschrieben**, außer mit `overwrite: true`: in Ordnern wird ein freier Name (`_2`) verwendet und ein vorhandener `output_path` ist ein Fehler. Eingaben werden nur gelesen; eine bearbeitete Datei wird nur als neue Kopie gespeichert (`_edited`).
- Alle Pfade müssen absolut sein. Die Engine läuft ohne Oberfläche, beschränkt auf einen privaten temporären Ordner pro Auftrag (Eingaben werden hineinkopiert, Ausgaben herausverschoben), und berührt nie die MaterialCraft-App.
- Alles läuft lokal ohne Netzwerkzugriff. Jeder Auftrag nutzt eine eigene Engine in einem temporären Ordner, der am Ende gelöscht wird.

## Entwicklung

```bash
npm run build       # TypeScript + Ein-Datei-Bundle (dist/bundle.cjs)
npm test            # Unit-Tests (Pfadlogik für Windows, macOS und Linux)
npm run test:e2e    # 20 End-to-End-Prüfungen über echtes MCP-stdio (ein synthetisches Ziegelfoto)
npm run pack:mcpb   # materialcraft-mcp-server.mcpb
npm run pack:codex  # Plugin-Zip für Codex / DeepSeek Harness
```

Linux-Test in Docker (zuerst `materialcraft-<version>-linux-x86_64.tar.gz` entpacken):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/pfad/zu/materialcraft-0.4.1-linux-x86_64:/opt/materialcraft:ro" -e MATERIALCRAFT_DIR=/opt/materialcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## Lizenz

Apache-2.0. MaterialCraft ist © seiner Autoren (Storytold), MIT oder Apache-2.0.
Dieses Projekt ist weder mit MaterialCraft noch mit Storytold verbunden oder von ihnen unterstützt. Substance 3D Designer ist eine Marke von Adobe.
