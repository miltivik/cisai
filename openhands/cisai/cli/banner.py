from __future__ import annotations

import sys


def _ensure_utf8() -> None:
    # ponytail: Windows consoles default to cp1252; the banner uses Unicode box glyphs.
    try:
        sys.stdout.reconfigure(encoding='utf-8')  # type: ignore[union-attr]
    except Exception:
        pass


_BANNER = """\
 ▄████▄   ██▓  ██████  ▄▄▄       ██▓
▒██▀ ▀█  ▓██▒▒██    ▒ ▒████▄    ▓██▒
▒▓█    ▄ ▒██▒░ ▓██▄   ▒██  ▀█▄  ▒██▒
▒▓▓▄ ▄██▒░██░  ▒   ██▒░██▄▄▄▄██ ░██░
▒ ▓███▀ ░░██░▒██████▒▒ ▓█   ▓██▒░██░
░ ░▒ ▒  ░░▓  ▒ ▒▓▒ ▒ ░ ▒▒   ▓▒█░░▓
  ░  ▒    ▒ ░░ ░▒  ░ ░  ▒   ▒▒ ░ ▒ ░
░         ▒ ░░  ░  ░    ░   ▒    ▒ ░
░ ░       ░        ░        ░  ░ ░
░"""


def _rgb(r: int, g: int, b: int) -> str:
    return f'\x1b[38;2;{r};{g};{b}m'


def show_banner() -> None:
    _ensure_utf8()
    lines = _BANNER.splitlines()
    top = (220, 20, 60)  # carmesí
    bot = (255, 69, 0)  # rojo fuego / naranja
    n = max(len(lines) - 1, 1)
    for i, line in enumerate(lines):
        t = i / n
        r = round(top[0] + (bot[0] - top[0]) * t)
        g = round(top[1] + (bot[1] - top[1]) * t)
        b = round(top[2] + (bot[2] - top[2]) * t)
        print(_rgb(r, g, b) + line + '\x1b[0m')
