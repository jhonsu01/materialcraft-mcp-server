<p align="center"><img src="icon.png" width="120" alt="Ícone do MaterialCraft Bridge"></p>

<h1 align="center">MaterialCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <b>Português</b> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Deixe o Claude criar materiais PBR com o <b>MaterialCraft</b> instalado no seu computador — <b>Windows, macOS e Linux</b>:<br>
  materiais a partir de uma foto ou de valores, pacotes .sbs do Substance Designer convertidos em mapas de textura, materiais portáteis .mcmat e renders 3D.
</p>

---

## Por quê

[MaterialCraft](https://github.com/storytold/materialcraft) é um designer de materiais por nós de código aberto no estilo do Substance Designer, com uma CLI sem interface (`materialcraft-cli`) que abre pacotes .sbs, e um modo MCP. Este servidor [Model Context Protocol](https://modelcontextprotocol.io) o transforma em **ferramentas de arquivo de entrada / arquivo de saída** para o Claude, para você pedir coisas como:

> *"Transforme esta foto de tijolos em um material PBR e exporte os mapas."*
> *"Gere os mapas PNG 2K deste .sbs com a entrada de rugosidade em 0,3."*
> *"Faça um material de ouro escovado e renderize numa esfera."*
> *"Converta todos os .sbs desta pasta para .mcraft."*

Irmão de [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [figcraft-mcp-server](https://github.com/jhonsu01/figcraft-mcp-server), [anicraft-mcp-server](https://github.com/jhonsu01/anicraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server) e [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Plataformas

| SO | Pacote do MaterialCraft a instalar | Onde o servidor o encontra (sem configuração) | Status |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI ou zip portátil | `C:\Program Files\MaterialCraft`, `C:\Program Files\ArtCraft\MaterialCraft`, `%LOCALAPPDATA%\Programs\MaterialCraft`, `PATH` | ✅ Verificado (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` ou `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/materialcraft/bin`, `~/.local/bin`, `PATH` | ✅ Verificado (Debian 12, sem interface) |
| **macOS** 11+ (Apple silicon e Intel) | `.dmg` (o app) **mais** `materialcraft-cli-<versão>-macos-universal.zip` | `/Applications/MaterialCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Suportado, ainda não testado em um Mac |

Todos os downloads: [versões do MaterialCraft](https://github.com/storytold/materialcraft/releases) (também há um tar.gz para FreeBSD; aponte `MATERIALCRAFT_DIR` para ele). Em qualquer outro lugar: defina `MATERIALCRAFT_DIR` (pasta, raiz do `.tar.gz` ou `MaterialCraft.app`) ou `MATERIALCRAFT_CLI`.

- **macOS:** o DMG contém só o app. Descompacte o zip separado do `materialcraft-cli` e mova `materialcraft-cli` para `/usr/local/bin` (ou aponte `MATERIALCRAFT_CLI` para ele). A primeira execução verifica online a notarização da Apple.
- **Linux:** o AppImage e o Flatpak contêm só o app, não o `materialcraft-cli`; use o deb, o rpm ou o tar.gz. Para um app AppImage, defina `MATERIALCRAFT_APP` para que `open_in_materialcraft` possa abri-lo. Em um servidor sem GPU, a configuração verificada usou `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`.

## Como funciona

| Parte | O que é |
| --- | --- |
| **Motor do MaterialCraft** (`materialcraft-cli mcp`) | O próprio motor do MaterialCraft: grafos de nós atômicos, o leitor e gravador de .sbs, o cozimento que gera cada saída e o render de prévia 3D. Iniciado do zero a cada trabalho, confinado a uma pasta temporária privada, e nunca toca no app MaterialCraft. |
| **Servidor MCP** (Node.js) | 9 ferramentas de alto nível. Monta um grafo PBR a partir de uma foto (cor, altura, normal, rugosidade, oclusão de ambiente) ou de valores, cozinha pacotes em mapas e devolve um render 3D. |

## Ferramentas

| Ferramenta | O que faz |
| --- | --- |
| `create_material` | Um material PBR a partir de uma foto ou textura (cor base, altura pelo brilho, um mapa normal, rugosidade e oclusão de ambiente pelos tons) ou de valores (cor, rugosidade, metálico); salvo como mapas, .mcmat e .mcraft / .sbs |
| `cook_material` | Um pacote .sbs ou .mcraft com as entradas expostas definidas → mapas de textura (png, jpg, tga, exr, de 8 a 32 bits), .mcmat ou um pacote convertido |
| `export_material` | Um pacote, uma lista ou uma pasta → mapas, .mcmat ou pacotes convertidos |
| `render_material` | Imagens de um material numa bola, cubo arredondado, esfera, plano ou toro |
| `get_material_info` | Grafos, saídas, entradas expostas, número de nós, erros de cozimento e avisos de importação |
| `list_materialcraft_catalog` | Comandos do motor, nós, cenas 3D e formatos |
| `run_materialcraft_commands` | Qualquer comando do motor mais `graph_new`, `node_add`, `node_connect`, `node_param`... em uma sessão (referências `$steps[N].campo`), depois salvar |
| `open_in_materialcraft` | Abre pacotes no app MaterialCraft |
| `get_materialcraft_status` | Plataforma, instalação, versão, comandos e nós |

| | |
| --- | --- |
| **Lê** | .sbs, .mcraft; imagens (png, jpg, tga, tif, bmp, webp, exr, hdr) |
| **Escreve** | mapas de textura (png, jpg, tga, bmp, webp, exr, hdr), .mcmat, .mcraft, .sbs |

Nós de .sbs não suportados são mantidos como marcadores e listados nos avisos.

## Exemplo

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

- **MaterialCraft** com `materialcraft-cli` (testado com **0.4.1**); veja [Plataformas](#plataformas)
- Node.js ≥ 20 (incluído no Claude Desktop para instalações `.mcpb`)

## Instalação

### Claude Desktop (recomendado, todas as plataformas)

1. Baixe `materialcraft-mcp-server.mcpb` da [versão mais recente](https://github.com/jhonsu01/materialcraft-mcp-server/releases/latest).
2. Dê um clique duplo (ou arraste para o Claude Desktop → *Configurações → Extensões*) e clique em **Instalar**.
3. Opcional: se o MaterialCraft não estiver em um local padrão, informe a pasta dele ou o caminho do `materialcraft-cli` nas configurações da extensão.

### Claude Code e Cowork (plugin)

Adicione o marketplace `jhonsu01/sunsam-plugins` (no Claude Code: `/plugin marketplace add jhonsu01/sunsam-plugins`; no app do Claude: *Plugins → Adicionar → Adicionar marketplace*) e instale **materialcraft-bridge**.

### Sunsam Code

Instale o **MaterialCraft Bridge** pelo marketplace do [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode), ou solte o `.mcpb` em *MCP → Instalar extensão*.

### Codex (OpenAI)

**Recomendado — o marketplace (recebe atualizações):** *Plugins → Adicionar → Adicionar marketplace*, origem `jhonsu01/craft-marketplace`, referência `main`, e instale o **MaterialCraft Bridge** em **Craft Bridges** ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). As novas versões chegam ao atualizar o marketplace. Ou envie o zip (o Codex o guarda na sua conta e recusa um zip mais novo com o mesmo nome):

1. Baixe `materialcraft-mcp-server-<versão>-codex.zip` da [versão mais recente](https://github.com/jhonsu01/materialcraft-mcp-server/releases/latest).
2. No Codex: *Plugins → Adicionar → Novo plugin*, escolha o zip e clique em **Adicionar plugin**.
3. O Codex inicia o servidor com `node`, então o Node.js ≥ 20 precisa estar no `PATH`. Se o MaterialCraft não estiver em um local padrão, defina `MATERIALCRAFT_DIR` ou `MATERIALCRAFT_CLI` como variáveis de ambiente do sistema (o Codex não tem formulário de configuração para plugins locais).

### DeepSeek Harness

1. *Plugins → Add plugin*, digite `github:jhonsu01/craft-marketplace#path:/plugins/materialcraft-mcp-server` e clique em **Install** e depois em **Enable now**.
2. O Harness inicia o servidor com seu próprio cliente MCP e `node` (Node.js ≥ 20 no `PATH`); as ferramentas aparecem como `mcp__materialcraft__<ferramenta>` e os arquivos de saída como cartões que abrem no Harness.
3. O Harness ainda não atualiza plugins sozinho: para atualizar, desinstale o plugin e instale-o de novo com o mesmo endereço.

### Claude Code / outros clientes MCP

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

## Configuração

| Variável | Significado |
| --- | --- |
| `MATERIALCRAFT_DIR` | Pasta do MaterialCraft, um de seus executáveis, a raiz de um `.tar.gz` (com `bin/`) ou `MaterialCraft.app`. Padrão: detecção automática |
| `MATERIALCRAFT_CLI` | Caminho do `materialcraft-cli` / `materialcraft-cli.exe` (tem prioridade sobre `MATERIALCRAFT_DIR`) |
| `MATERIALCRAFT_APP` | Caminho do app de desktop quando ele está em outro lugar (ex.: um AppImage no Linux) |
| `MATERIALCRAFT_MCP_TIMEOUT` | Máximo de segundos por chamada ao motor (padrão 3600) |

## Segurança

- Os arquivos **nunca são sobrescritos** sem `overwrite: true`: em pastas é usado um nome livre (`_2`) e um `output_path` existente é um erro. As entradas são apenas lidas; um arquivo editado é salvo só como nova cópia (`_edited`).
- Todos os caminhos devem ser absolutos. O motor roda sem interface, confinado a uma pasta temporária privada em cada trabalho (as entradas são copiadas para dentro e as saídas movidas para fora), e nunca toca no app MaterialCraft.
- Tudo roda localmente, sem acesso à rede. Cada tarefa usa um motor privado em uma pasta temporária que é apagada no final.

## Desenvolvimento

```bash
npm run build       # TypeScript + bundle de arquivo único (dist/bundle.cjs)
npm test            # testes unitários (lógica de caminhos de Windows, macOS e Linux)
npm run test:e2e    # 18 verificações de ponta a ponta via MCP stdio real (uma foto sintética de tijolos)
npm run pack:mcpb   # materialcraft-mcp-server.mcpb
npm run pack:codex  # zip do plugin para Codex / DeepSeek Harness
```

Teste de Linux no Docker (descompacte antes `materialcraft-<versão>-linux-x86_64.tar.gz`):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/caminho/para/materialcraft-0.4.1-linux-x86_64:/opt/materialcraft:ro" -e MATERIALCRAFT_DIR=/opt/materialcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## Licença

Apache-2.0. O MaterialCraft é © de seus autores (Storytold), MIT ou Apache-2.0.
Este projeto não é afiliado nem endossado pelo MaterialCraft ou pela Storytold. Substance 3D Designer é uma marca da Adobe.
