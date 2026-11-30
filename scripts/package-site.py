#!/usr/bin/env python3
"""Mirror the committed standalone game into an existing Sites source checkout."""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import sys

root = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('checkout', type=Path, help='Existing Sites source checkout')
args = parser.parse_args()
target = args.checkout.resolve()
if target == root or not (target / '.git').exists():
    parser.error('Use a separate, existing Sites source checkout.')
manifest = json.loads((root / '.openai/hosting.json').read_text())
existing = json.loads((target / '.openai/hosting.json').read_text())
if existing['project_id'] != manifest['project_id']:
    parser.error('The destination belongs to a different Site.')
subprocess.run([sys.executable, str(root / 'scripts/package-game.py')], cwd=root, check=True)
commit = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=root, text=True).strip()
(target / 'dist').mkdir(exist_ok=True)
shutil.copyfile(root / 'Play Idlewick.html', target / 'dist/index.html')
(target / '.openai/hosting.json').write_text(json.dumps(manifest, indent=2) + '\n')
(target / 'README.md').write_text(
    '# Idlewick hosted build\n\n'
    'Canonical source: https://github.com/lukeharkness94-cmd/idlewick\n\n'
    f'Source commit: `{commit}`\n\n'
    'This repository mirrors the standalone game for Sites. Make game changes in the canonical repository, '
    'run its required checks, and use `python3 scripts/package-site.py <sites-checkout>` to update this mirror. '
    'Preserve the Site identity and audience. Browser saves are local to this address; Settings → Save data '
    'provides export/import between addresses and devices.\n')
print(f'Site prepared from {commit}: {target}')
