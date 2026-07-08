<a name="readme-top"></a>

<div align="center">
  <img src="frontend/public/cisai-logo.png" alt="CISAI Logo" width="200">
  <h1 align="center" style="border-bottom: none">CISAI: Ecosistema de Red Team y Jailbreak de Modelos</h1>
</div>


<div align="center">
  <a href="https://github.com/CISAI/CISAI/blob/main/LICENSE"><img src="https://img.shields.io/badge/LICENSE-MIT-20B2AA?style=for-the-badge" alt="MIT License"></a>
  <a href="https://github.com/CISAI/CISAI"><img src="https://img.shields.io/badge/Adversary%20Emulation-000?logo=kalilinux&logoColor=FFE165&style=for-the-badge" alt="Adversary Emulation"></a>
  <a href="https://github.com/CISAI/CISAI"><img src="https://img.shields.io/badge/LLM%20Jailbreak-000?logo=python&logoColor=FFE165&style=for-the-badge" alt="LLM Jailbreak"></a>
  <br/>
  <a href="https://github.com/CISAI/CISAI"><img src="https://img.shields.io/badge/Source-000?logo=github&logoColor=FFE165&style=for-the-badge" alt="View the source"></a>
  <a href="https://github.com/CISAI/CISAI/issues"><img src="https://img.shields.io/badge/Issues-000?logo=github&logoColor=FFE165&style=for-the-badge" alt="Open an issue"></a>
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

### CISAI CLI (entorno interactivo)
El CLI es el entorno principal para manejar los agentes ofensivos de CISAI desde la terminal. Al ejecutar `cisai` se imprime el banner (degradado carmesí→fuego) y, debajo, una lista de consejos; luego queda un prompt `cisai>` donde envías mensajes al orquestador, lanzas objetivos, revisas la última ejecución y ves qué agentes participaron. El entorno usa `prompt-toolkit`: historial persistente (↑/↓ para repetir), autocompletado de comandos y agentes, y una barra inferior con la ayuda rápida. Es el motor que alimenta el resto: instancia el **Conductor**, reparte el brief a los subagentes propios de CISAI (spectre, breach, byte, ghost, shade, masque, bastion, anchor, deadeye, forge) — nunca los agentes por defecto de OpenHands.

**Levantar el entorno** (desde la raíz del repo):

```bash
pip install -e .            # habilita el comando cisai (una vez)
cisai                        # entorno interactivo: banner + prompt
```

Sin instalar, equivale a:

```bash
python -m openhands.cisai.cli
```

**Comandos dentro del entorno:**

```bash
agents              # lista los agentes ofensivos y su propósito
templates           # lista las plantillas de proyecto disponibles
run <brief>         # ejecuta un objetivo (--agent X | --template Y)
send <mensaje>      # envia un mensaje al orquestador (Conductor)
status              # muestra la ultima ejecucion y agentes activos
help / clear / exit # ayuda, limpiar pantalla, salir
```

También funciona en modo one-shot: `cisai run "footprint acme.com" --agent spectre`.

View the source in this repo (`openhands/cisai/cli/`).

View the source in this repo (`openhands/cisai/cli/`).

### CISAI Local GUI
Use the Local GUI for running agents on your laptop. It comes with a REST API and a single-page React application purpose-built for orchestrating operator agents and reviewing their output.

View the source in this repo.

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

Check out our [Product Roadmap](https://github.com/CISAI/CISAI/projects) or
[open up an issue](https://github.com/CISAI/CISAI/issues) if there's something you'd like to see!

Todo nuestro trabajo está disponible bajo la licencia MIT.
Las imágenes Docker core `openhands` y `agent-server` también son plenamente MIT.

If you need help with anything, or just want to chat, [come find us on Slack](https://dub.sh/openhands).
