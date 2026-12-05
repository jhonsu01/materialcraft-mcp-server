<p align="center"><img src="icon.png" width="120" alt="Icône de MaterialCraft Bridge"></p>

<h1 align="center">MaterialCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <b>Français</b> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Laissez Claude créer des matériaux PBR avec le <b>MaterialCraft</b> installé sur votre ordinateur — <b>Windows, macOS et Linux</b> :<br>
  matériaux à partir d’une photo ou de valeurs, paquets .sbs de Substance Designer calculés en cartes de textures, matériaux portables .mcmat et rendus 3D.
</p>

---

## Pourquoi

[MaterialCraft](https://github.com/storytold/materialcraft) est un concepteur de matériaux par nœuds open source dans l'esprit de Substance Designer, avec une CLI sans interface (`materialcraft-cli`) qui ouvre les paquets .sbs, et un mode MCP. Ce serveur [Model Context Protocol](https://modelcontextprotocol.io) le transforme en **outils fichier en entrée / fichier en sortie** pour Claude, pour demander par exemple :

> *« Transforme cette photo de briques en matériau PBR et exporte les cartes. »*
> *« Calcule ce .sbs en cartes PNG 2K avec son entrée de rugosité à 0,3. »*
> *« Fais un matériau d'or brossé et rends-le sur une sphère. »*
> *« Convertis chaque .sbs de ce dossier en .mcraft. »*

Frère de [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [figcraft-mcp-server](https://github.com/jhonsu01/figcraft-mcp-server), [anicraft-mcp-server](https://github.com/jhonsu01/anicraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server) et [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Plateformes

| OS | Paquet MaterialCraft à installer | Où le serveur le trouve (sans configuration) | État |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI ou zip portable | `C:\Program Files\MaterialCraft`, `C:\Program Files\ArtCraft\MaterialCraft`, `%LOCALAPPDATA%\Programs\MaterialCraft`, `PATH` | ✅ Vérifié (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` ou `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/materialcraft/bin`, `~/.local/bin`, `PATH` | ✅ Vérifié (Debian 12, sans interface) |
| **macOS** 11+ (Apple silicon et Intel) | `.dmg` (l'application) **plus** `materialcraft-cli-<version>-macos-universal.zip` | `/Applications/MaterialCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Pris en charge, pas encore testé sur un Mac |

Tous les téléchargements : [versions de MaterialCraft](https://github.com/storytold/materialcraft/releases) (il existe aussi un tar.gz pour FreeBSD ; pointez `MATERIALCRAFT_DIR` dessus). Ailleurs : définissez `MATERIALCRAFT_DIR` (dossier, racine du `.tar.gz` ou `MaterialCraft.app`) ou `MATERIALCRAFT_CLI`.

- **macOS :** le DMG ne contient que l'application. Décompressez le zip séparé de `materialcraft-cli` et déplacez `materialcraft-cli` vers `/usr/local/bin` (ou pointez `MATERIALCRAFT_CLI` dessus). Le premier lancement vérifie en ligne la notarisation d'Apple.
- **Linux :** l'AppImage et le Flatpak ne contiennent que l'application, pas `materialcraft-cli` ; utilisez le deb, le rpm ou le tar.gz. Pour une application AppImage, définissez `MATERIALCRAFT_APP` pour que `open_in_materialcraft` puisse la lancer. Sur un serveur sans GPU, la configuration vérifiée utilisait `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`.

## Fonctionnement

| Élément | Ce que c'est |
| --- | --- |
| **Moteur MaterialCraft** (`materialcraft-cli mcp`) | Le moteur de MaterialCraft lui-même : graphes de nœuds atomiques, lecteur et écrivain .sbs, le calcul de chaque sortie et le rendu d'aperçu 3D. Lancé à neuf pour chaque tâche, confiné à un dossier temporaire privé, il ne touche jamais l'app MaterialCraft. |
| **Serveur MCP** (Node.js) | 9 outils de haut niveau. Construit un graphe PBR à partir d'une photo (couleur, hauteur, normale, rugosité, occlusion ambiante) ou de valeurs, calcule les paquets en cartes et renvoie un rendu 3D. |

## Outils

| Outil | Ce qu'il fait |
| --- | --- |
| `create_material` | Un matériau PBR à partir d'une photo ou d'une texture (couleur de base, hauteur selon la luminosité, une carte normale, rugosité et occlusion ambiante selon les tons) ou de valeurs (couleur, rugosité, métal) ; enregistré en cartes, .mcmat et .mcraft / .sbs |
| `cook_material` | Un paquet .sbs ou .mcraft avec ses entrées exposées réglées → cartes de textures (png, jpg, tga, exr, de 8 à 32 bits), .mcmat ou un paquet converti |
| `export_material` | Un paquet, une liste ou un dossier → cartes, .mcmat ou paquets convertis |
| `render_material` | Images d'un matériau sur une boule, un cube arrondi, une sphère, un plan ou un tore |
| `get_material_info` | Graphes, sorties, entrées exposées, nombre de nœuds, erreurs de calcul et avertissements d'import |
| `list_materialcraft_catalog` | Commandes du moteur, nœuds, scènes 3D et formats |
| `run_materialcraft_commands` | N'importe quelle commande du moteur plus `graph_new`, `node_add`, `node_connect`, `node_param`... dans une session (références `$steps[N].champ`), puis enregistrement |
| `open_in_materialcraft` | Ouvre des paquets dans l'app MaterialCraft |
| `get_materialcraft_status` | Plateforme, installation, version, commandes et nœuds |

| | |
| --- | --- |
| **Lit** | .sbs, .mcraft ; images (png, jpg, tga, tif, bmp, webp, exr, hdr) |
| **Écrit** | cartes de textures (png, jpg, tga, bmp, webp, exr, hdr), .mcmat, .mcraft, .sbs |

Les nœuds .sbs non pris en charge sont conservés comme espaces réservés et listés dans les avertissements.

## Exemple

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

## Prérequis

- **MaterialCraft** avec `materialcraft-cli` (testé avec **0.4.1**) ; voir [Plateformes](#plateformes)
- Node.js ≥ 20 (fourni avec Claude Desktop pour les installations `.mcpb`)

## Installation

### Claude Desktop (recommandé, toutes plateformes)

1. Téléchargez `materialcraft-mcp-server.mcpb` depuis la [dernière version](https://github.com/jhonsu01/materialcraft-mcp-server/releases/latest).
2. Double-cliquez dessus (ou glissez-le dans Claude Desktop → *Paramètres → Extensions*) et cliquez sur **Installer**.
3. Facultatif : si MaterialCraft n'est pas à un emplacement standard, indiquez son dossier ou le chemin de `materialcraft-cli` dans les paramètres de l'extension.

### Claude Code et Cowork (plugin)

Ajoutez la marketplace `jhonsu01/sunsam-plugins` (dans Claude Code : `/plugin marketplace add jhonsu01/sunsam-plugins` ; dans l'app Claude : *Plugins → Ajouter → Ajouter une marketplace*) et installez **materialcraft-bridge**.

### Sunsam Code

Installez **MaterialCraft Bridge** depuis la marketplace de [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode), ou déposez le `.mcpb` dans *MCP → Installer une extension*.

### Codex (OpenAI)

**Recommandé — le marketplace (reçoit les mises à jour) :** *Plugins → Ajouter → Ajouter un marketplace*, source `jhonsu01/craft-marketplace`, référence `main`, puis installez **MaterialCraft Bridge** depuis **Craft Bridges** ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). Les nouvelles versions arrivent en actualisant le marketplace. Ou envoyez le zip (Codex le garde dans votre compte et refuse un zip plus récent portant le même nom) :

1. Téléchargez `materialcraft-mcp-server-<version>-codex.zip` depuis la [dernière version](https://github.com/jhonsu01/materialcraft-mcp-server/releases/latest).
2. Dans Codex : *Plugins → Ajouter → Nouveau plugin*, choisissez le zip et cliquez sur **Ajouter le plugin**.
3. Codex lance le serveur avec `node` : Node.js ≥ 20 doit donc être dans le `PATH`. Si MaterialCraft n'est pas à un emplacement standard, définissez `MATERIALCRAFT_DIR` ou `MATERIALCRAFT_CLI` comme variables d'environnement système (Codex n'a pas de formulaire de paramètres pour les plugins locaux).

### DeepSeek Harness

1. *Plugins → Add plugin*, saisissez `github:jhonsu01/craft-marketplace#path:/plugins/materialcraft-mcp-server` puis cliquez sur **Install**, puis sur **Enable now**.
2. Harness lance le serveur avec son propre client MCP et `node` (Node.js ≥ 20 dans le `PATH`) ; les outils apparaissent sous la forme `mcp__materialcraft__<outil>` et les fichiers produits comme des cartes qui s'ouvrent dans Harness.
3. Harness ne met pas encore les plugins à jour tout seul : pour mettre à jour, désinstallez le plugin puis réinstallez-le avec la même adresse.

### Claude Code / autres clients MCP

```bash
git clone https://github.com/jhonsu01/materialcraft-mcp-server.git
cd materialcraft-mcp-server
npm install
npm run build
```

Windows :

```bash
claude mcp add materialcraft -- node "%CD%\dist\bundle.cjs"
```

macOS / Linux :

```bash
claude mcp add materialcraft -- node "$PWD/dist/bundle.cjs"
```

## Configuration

| Variable | Signification |
| --- | --- |
| `MATERIALCRAFT_DIR` | Dossier de MaterialCraft, l'un de ses exécutables, la racine d'un `.tar.gz` (avec `bin/`) ou `MaterialCraft.app`. Par défaut : détection automatique |
| `MATERIALCRAFT_CLI` | Chemin de `materialcraft-cli` / `materialcraft-cli.exe` (prioritaire sur `MATERIALCRAFT_DIR`) |
| `MATERIALCRAFT_APP` | Chemin de l'application de bureau si elle est ailleurs (par ex. une AppImage Linux) |
| `MATERIALCRAFT_MCP_TIMEOUT` | Nombre maximal de secondes par appel au moteur (3600 par défaut) |

## Sécurité

- Les fichiers ne sont **jamais écrasés** sans `overwrite: true` : dans un dossier, un nom libre (`_2`) est utilisé et un `output_path` existant est une erreur. Les entrées sont seulement lues ; un fichier modifié est enregistré uniquement comme nouvelle copie (`_edited`).
- Tous les chemins doivent être absolus. Le moteur tourne sans interface, confiné à un dossier temporaire privé pour chaque tâche (les entrées y sont copiées, les sorties en sont déplacées), et ne touche jamais l'app MaterialCraft.
- Tout s'exécute en local, sans accès réseau. Chaque tâche utilise un moteur privé dans un dossier temporaire supprimé à la fin.

## Développement

```bash
npm run build       # TypeScript + bundle en un seul fichier (dist/bundle.cjs)
npm test            # tests unitaires (logique des chemins Windows, macOS et Linux)
npm run test:e2e    # 20 vérifications de bout en bout via un vrai MCP stdio (une photo synthétique de briques)
npm run pack:mcpb   # materialcraft-mcp-server.mcpb
npm run pack:codex  # zip du plugin Codex / DeepSeek Harness
```

Test Linux dans Docker (décompressez d'abord `materialcraft-<version>-linux-x86_64.tar.gz`) :

```bash
docker run --rm -v "$PWD:/work:ro" -v "/chemin/vers/materialcraft-0.4.1-linux-x86_64:/opt/materialcraft:ro" -e MATERIALCRAFT_DIR=/opt/materialcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## Licence

Apache-2.0. MaterialCraft est © ses auteurs (Storytold), MIT ou Apache-2.0.
Ce projet n'est ni affilié ni approuvé par MaterialCraft ou Storytold. Substance 3D Designer est une marque de Adobe.
