#!/usr/bin/env python3
"""Comprueba contratos JSON y enlaces locales de la documentación del proyecto."""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
for file in (root / 'docs/api').glob('*.json'):
    json.loads(file.read_text())
for relative in ['README.md', 'docs/estado-implementacion.md', 'docs/evidencias/README.md']:
    file = root / relative
    if not file.exists():
        raise SystemExit(f'Falta {relative}')
    for target in re.findall(r'\]\(([^)]+)\)', file.read_text()):
        if target.startswith(('https://', 'http://', '#')):
            continue
        if not (file.parent / target.split('#')[0]).exists():
            raise SystemExit(f'Enlace inexistente en {relative}: {target}')
print('JSON y enlaces locales correctos.')
