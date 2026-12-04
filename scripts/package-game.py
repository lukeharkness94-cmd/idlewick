"""Package the browser game and local fonts into one standalone HTML file."""
from pathlib import Path
import argparse
import base64
import re
import subprocess
import sys

parser = argparse.ArgumentParser()
parser.add_argument("output", nargs="?", type=Path,
                    default=Path(__file__).resolve().parents[1] / "Play Idlewick.html")
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
html = (root / "index.html").read_text()
html = re.sub(r'<link[^>]+https://[^>]+>', '', html)

def stylesheet(match):
    source = root / match[1]
    css = source.read_text()
    def font_url(font):
        data = base64.b64encode((source.parent / font[1]).read_bytes()).decode()
        return 'url(data:font/woff2;base64,' + data + ')'
    css = re.sub(r'url\(\./([^)]*\.woff2)\)', font_url, css)
    return '<style>' + css + '</style>'

html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', stylesheet, html)
def script(match):
    source = (root / match[1]).read_text()
    # all artwork is drawn in code (js/pixelart.js and friends); there are no image files to embed
    return '<script>\n' + source + '\n</script>'

html = re.sub(r'<script src="([^"]+)"></script>',
              script, html)
args.output.parent.mkdir(parents=True, exist_ok=True)
# Build check (owner, 4 Dec 2026): every quest declares a reward type and pays what it declares. The candidate is
# written beside the output and only replaces it when the check passes; a failing check fails the build.
candidate = args.output.with_name(args.output.name + '.candidate')
candidate.write_text(html)
try:
    check = subprocess.run(['node', str(root / 'scripts' / 'check-quest-rewards.cjs'), str(candidate)], capture_output=True, text=True)
except FileNotFoundError:
    candidate.unlink(missing_ok=True)
    sys.exit('Build failed: Node is needed to check the quest rewards (scripts/check-quest-rewards.cjs).')
if check.returncode != 0:
    candidate.unlink(missing_ok=True)
    sys.exit('Build failed.\n' + (check.stderr or check.stdout).strip())
candidate.replace(args.output)
print(check.stdout.strip())
print(args.output.resolve())
