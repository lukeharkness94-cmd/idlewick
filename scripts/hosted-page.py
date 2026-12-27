"""Make the copy of the game for its hosted page (the owner's playable artifact) from the built "Play Idlewick.html".

It adds two things the game itself never carries: the search description, and the line that hands the page's own save prompt to
Save to file (js/util.js DQ.saveFile), as a hosted page ignores ordinary downloads. The page must declare "downloads".
Usage: python3 scripts/hosted-page.py <out.html>, after scripts/package-game.py."""
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SEARCH = ("Idlewick, a cosy idle RPG in hand-drawn pixel art that you play in the browser on a desktop or laptop. Learn 22 skills "
          "such as fishing, mining, cooking and combat, do quests for townsfolk, restore eight towns and beat their bosses, while your "
          "hero keeps working when you are away. It is an incremental, RuneScape-like game with a dark slate and parchment-grey look.")
FILES = "<script>if (window.claude && window.claude.use) window.idlewickFiles = () => window.claude.use('downloads');</script>"
TITLE = "<title>Idlewick</title>"

page = (ROOT / "Play Idlewick.html").read_text(encoding="utf-8")
assert page.count(TITLE) == 1 and page[:15].lower() == "<!doctype html>", "not the built game"
page = "<!DOCTYPE html>" + page[15:].replace(TITLE, f'{TITLE}\n<meta name="claude:search" content="{SEARCH}">\n{FILES}')
pathlib.Path(sys.argv[1]).write_text(page, encoding="utf-8")
print(sys.argv[1], len(page.encode()))
