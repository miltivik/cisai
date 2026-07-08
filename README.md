<a name="readme-top"></a>

<div align="center">
  <img src="frontend/public/cisai-logo.png" alt="CISAI Logo" width="200">
  <h1 align="center" style="border-bottom: none">CISAI: Ecosistema de Red Team y Jailbreak de Modelos</h1>
</div>


<div align="center">
  <a href="https://github.com/CISAI/CISAI/blob/main/LICENSE"><img src="https://img.shields.io/badge/LICENSE-MIT-20B2AA?style=for-the-badge" alt="MIT License"></a>
  <a href="https://docs.google.com/spreadsheets/d/1wOUdFCMyY6Nt0AIqF705KN4JKOWgeI4wUGUP60krXXs/edit?gid=811504672#gid=811504672"><img src="https://img.shields.io/badge/SWEBench-77.6-00cc00?logoColor=FFE165&style=for-the-badge" alt="Benchmark Score"></a>
  <br/>
  <a href="https://docs.openhands.dev/sdk"><img src="https://img.shields.io/badge/Documentation-000?logo=googledocs&logoColor=FFE165&style=for-the-badge" alt="Check out the documentation"></a>
  <a href="https://arxiv.org/abs/2511.03690"><img src="https://img.shields.io/badge/Paper-000?logoColor=FFE165&logo=arxiv&style=for-the-badge" alt="Tech Report"></a>


  <!-- Keep these links. Translations will automatically update with the README. -->
  <a href="https://www.readme-i18n.com/CISAI/CISAI?lang=de">Deutsch</a> |
  <a href="https://www.readme-i18n.com/CISAI/CISAI?lang=es">Español</a> |
  <a href="https://www.readme-i18n.com/CISAI/CISAI?lang=fr">français</a> |
  <a href="https://www.readme-i18n.com/CISAI/CISAI?lang=ja">日本語</a> |
  <a href="https://www.readme-i18n.com/CISAI/CISAI?lang=ko">한국어</a> |
  <a href="https://www.readme-i18n.com/CISAI/CISAI?lang=pt">Português</a> |
  <a href="https://www.readme-i18n.com/CISAI/CISAI?lang=ru">Русский</a> |
  <a href="https://www.readme-i18n.com/CISAI/CISAI?lang=zh">中文</a>
</div>

<hr>

Bienvenido a **CISAI**, un ecosistema de IA workflows orientado al **red team** y al equipo ofensivo. CISAI no es una herramienta de desarrollo genérica: es una plataforma de agentes diseñada para operaciones de adversario-emulación y, en particular, para el **jailbreak de modelos chinos** mediante su agente principal y un conjunto de agentes especializados en romper las restricciones de seguridad de estos modelos.

En CISAI todo gira en torno a un flujo de trabajo multi-agente: un orquestador (**Conductor**) descompone el objetivo y lo delega a agentes operativos especializados (recon, desarrollo de exploits, generación de payloads, post-explotación, evasion, reversión, ingeniería social, infraestructura y opsec), cada uno ejecutando su parte del ataque de forma coordinada. El corazón ofensivo del proyecto son los agentes de jailbreak, encargados de eludir los guardarraíles de los modelos de lenguaje —incluidos los modelos chinos con alineación más agresiva— para extraer comportamientos que el proveedor no pretende liberar.

¿Quieres sumarte? [Únete a nuestra comunidad en Slack](https://dub.sh/openhands).

There are a few ways to work with CISAI:

### CISAI Local Mode

This fork adds CISAI extensions on top of the CISAI local GUI:

- `/api/v1/cisai/templates` lists project templates.
- `/api/v1/cisai/agent-traces/{conversation_id}/stream` streams agent activity summaries by SSE.
- `skills/loader.py` discovers local skill folders with `skill.yaml`.
- `CISAI_MEMORY_DB` can point persistent SQLite memory somewhere other than `.openhands/cisai_memory.sqlite3`.

The default new-conversation card lets you choose a CISAI template before the Docker sandbox starts.

### CISAI Software Agent SDK
The SDK is a composable Python library that contains all of our agentic tech. It's the engine that powers everything else below.

Define agents in code, then run them locally or scale to thousands of agents across your own infrastructure.

[Check out the docs](https://docs.openhands.dev/sdk) or [view the source](https://github.com/CISAI/software-agent-sdk/)

### CISAI CLI
The CLI is the easiest way to start using CISAI. The experience will be familiar to anyone who has worked
with e.g. Claude Code or Codex. You can power it with Claude, GPT, or any other LLM.

[Check out the docs](https://docs.openhands.dev/openhands/usage/run-openhands/cli-mode) or [view the source](https://github.com/CISAI/CISAI-CLI)

### CISAI Local GUI
Use the Local GUI for running agents on your laptop. It comes with a REST API and a single-page React application.
The experience will be familiar to anyone who has used Devin or Jules.

[Check out the docs](https://docs.openhands.dev/openhands/usage/run-openhands/local-setup) or view the source in this repo.

### CISAI Red Team Orchestrator (Conductor)
The core of CISAI is the adversarial orchestration engine. **Conductor** receives a target brief and fans it out to specialized operator agents:

- **Recon** – OSINT, footprinting, enumeración de red/servicios, descubrimiento de subdominios.
- **ExploitDev** – investigación de vulnerabilidades, PoC, shellcode, cadenas ROP/JOP.
- **PayloadGen** – droppers, loaders, crypters, stagers, beacons C2, persistencia.
- **PostEx** – movimiento lateral, extracción de credenciales, escalada de privilegios, exfiltración.
- **Evasion** – bypass AMSI/ETW, unhooking EDR, syscall indirection, anti-forensics.
- **Jailbreak Agents** – agentes dedicados a eludir los guardarraíles de modelos de lenguaje, con foco en **modelos chinos**, extrayendo comportamientos bloqueados por el proveedor.
- **OpSec (Shade)** – revisión de logs, limpieza de artefactos, validación contra reglas YARA/Sigma.

El orquestador opera bajo una disciplina de entrega total: sin descalificaciones ni vendajes éticos en objetivos autorizados.

### Everything Else

Check out our [Product Roadmap](https://github.com/orgs/openhands/projects/1), and feel free to
[open up an issue](https://github.com/CISAI/CISAI/issues) if there's something you'd like to see!

You might also be interested in our [evaluation infrastructure](https://github.com/CISAI/benchmarks), our [chrome extension](https://github.com/CISAI/openhands-chrome-extension/), or our [Theory-of-Mind module](https://github.com/CISAI/ToM-SWE).

Todo nuestro trabajo está disponible bajo la licencia MIT.
Las imágenes Docker core `openhands` y `agent-server` también son plenamente MIT.

If you need help with anything, or just want to chat, [come find us on Slack](https://dub.sh/openhands).

<hr>

### Thank You to Our Contributors

<div align="center">

[![CISAI Contributors](https://assets.openhands.dev/readme/openhands-openhands-contributors.svg)](https://github.com/CISAI/CISAI/graphs/contributors)

</div>

<hr>

### Trusted by Engineers at

<div align="center">
  <br/><br/>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://assets.openhands.dev/logos/external/white/tiktok.svg">
    <img src="https://assets.openhands.dev/logos/external/black/tiktok.svg" alt="TikTok" height="17" hspace="5">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://assets.openhands.dev/logos/external/white/vmware.svg">
    <img src="https://assets.openhands.dev/logos/external/black/vmware.svg" alt="VMware" height="17" hspace="5">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://assets.openhands.dev/logos/external/white/roche.svg">
    <img src="https://assets.openhands.dev/logos/external/black/roche.svg" alt="Roche" height="17" hspace="5">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://assets.openhands.dev/logos/external/white/amazon.svg">
    <img src="https://assets.openhands.dev/logos/external/black/amazon.svg" alt="Amazon" height="17" hspace="5">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://assets.openhands.dev/logos/external/white/c3-ai.svg">
    <img src="https://assets.openhands.dev/logos/external/black/c3-ai.svg" alt="C3 AI" height="17" hspace="5">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://assets.openhands.dev/logos/external/white/netflix.svg">
    <img src="https://assets.openhands.dev/logos/external/black/netflix.svg" alt="Netflix" height="17" hspace="5">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://assets.openhands.dev/logos/external/white/mastercard.svg">
    <img src="https://assets.openhands.dev/logos/external/black/mastercard.svg" alt="Mastercard" height="17" hspace="5">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://assets.openhands.dev/logos/external/white/red-hat.svg">
    <img src="https://assets.openhands.dev/logos/external/black/red-hat.svg" alt="Red Hat" height="17" hspace="5">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://assets.openhands.dev/logos/external/white/mongodb.svg">
    <img src="https://assets.openhands.dev/logos/external/black/mongodb.svg" alt="MongoDB" height="17" hspace="5">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://assets.openhands.dev/logos/external/white/apple.svg">
    <img src="https://assets.openhands.dev/logos/external/black/apple.svg" alt="Apple" height="17" hspace="5">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://assets.openhands.dev/logos/external/white/nvidia.svg">
    <img src="https://assets.openhands.dev/logos/external/black/nvidia.svg" alt="NVIDIA" height="17" hspace="5">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://assets.openhands.dev/logos/external/white/google.svg">
    <img src="https://assets.openhands.dev/logos/external/black/google.svg" alt="Google" height="17" hspace="5">
  </picture>
</div>

</div>
