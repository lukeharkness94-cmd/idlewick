"""Draw the game's own ticks, crosses, stars, hearts and arrows into fonts/IdlewickMarks.woff2.

The text keeps the ordinary characters (screen readers and tests still read them); fonts/fonts.css hands just these
characters to this font, so each shows as a small pixel drawing in the text's own colour. Only needed after changing a
drawing below: pip install fonttools brotli, then python3 scripts/build-marks-font.py
"""
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

PX = 100          # one art pixel, in thousandths of the text size: seven of them are as tall as a capital
MIDDLE = 350      # drawings are centred on the middle of a capital letter
TICK = ['......##', '.....##.', '....##..', '##.##...', '.###....', '..#.....']
CROSS = ['##...##', '.##.##.', '..###..', '..###..', '.##.##.', '##...##']
STAR = ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '.###.###.', '.#.....#.']
STAR_OFF = ['....#....', '...#.#...', '...#.#...', '####.####', '#.......#', '.##...##.', '.#..#..#.', '.###.###.']
HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']
UP = ['...#...', '..###..', '.#####.', '#######']
ARROW = ['...##..', '....##.', '#######', '....##.', '...##..']
RING = ['.###.', '#...#', '#...#', '#...#', '.###.']
DOT = ['.###.', '#####', '#####', '#####', '.###.']
TURN = ['..###.#', '.#...##', '#...###', '#......', '#.....#', '.#...#.', '..###..']
SMALL_UP = ['..#..', '.###.', '#####']
GLYPHS = {0x2713: TICK, 0x2717: CROSS, 0x2605: STAR, 0x2606: STAR_OFF, 0x2665: HEART, 0x25B2: UP, 0x25BC: UP[::-1],
          0x25B4: SMALL_UP, 0x25BE: SMALL_UP[::-1], 0x2192: ARROW, 0x25CB: RING, 0x25CF: DOT, 0x21BB: TURN}


def draw(rows):
    pen, high = TTGlyphPen(None), len(rows)
    top = MIDDLE + high * PX // 2
    for y, row in enumerate(rows):
        x = 0
        while x < len(row):          # one rectangle a run, so neighbouring pixels leave no seam
            if row[x] != '#':
                x += 1
                continue
            end = x
            while end < len(row) and row[end] == '#':
                end += 1
            left, right, up, down = 40 + x * PX, 40 + end * PX, top - y * PX, top - (y + 1) * PX
            pen.moveTo((left, down)); pen.lineTo((left, up)); pen.lineTo((right, up)); pen.lineTo((right, down)); pen.closePath()
            x = end
    return pen.glyph(), 80 + len(rows[0]) * PX


names = ['.notdef'] + [f'uni{c:04X}' for c in GLYPHS]
glyphs, metrics = {'.notdef': TTGlyphPen(None).glyph()}, {'.notdef': (500, 0)}
for code, rows in GLYPHS.items():
    glyphs[f'uni{code:04X}'], width = draw(rows)
    metrics[f'uni{code:04X}'] = (width, 40)
font = FontBuilder(1000, isTTF=True)
font.setupGlyphOrder(names)
font.setupCharacterMap({c: f'uni{c:04X}' for c in GLYPHS})
font.setupGlyf(glyphs)
font.setupHorizontalMetrics(metrics)
font.setupHorizontalHeader(ascent=935, descent=-250)
font.setupNameTable({'familyName': 'Idlewick Marks', 'styleName': 'Regular'})
font.setupOS2(sTypoAscender=935, sTypoDescender=-250, usWinAscent=935, usWinDescent=250)
font.setupPost()
font.font['head'].created = font.font['head'].modified = 3849120000     # the same file every time it is built
font.font.recalcTimestamp = False
font.font.flavor = 'woff2'
out = Path(__file__).resolve().parents[1] / 'fonts' / 'IdlewickMarks.woff2'
font.save(out)
print(out, out.stat().st_size, 'bytes')
