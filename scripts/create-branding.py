"""Generate original CloudVaultly vector masters; requires fonttools and brotli."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

root=Path(__file__).resolve().parents[1]
font=TTFont(root/'public/fonts/outfit-2.woff2')
glyphs=font.getGlyphSet(); cmap=font.getBestCmap(); scale=52/font['head'].unitsPerEm
orange='#FF7E00'; cyan='#00F0FF'; white='#FFFFFF'; platinum='#A1A1AA'
frame='M47 6H23L6 23V41L23 58H47L58 47L50 39L41 48H28L16 36V28L28 16H41L50 25L58 17Z'
core='M32 26H38L42 30V36L38 40H32L28 36V30Z'
bridge='M47 12H29C18 12 9 21 9 32S18 52 29 52H47V42H29C23 42 19 38 19 32S23 22 29 22H47Z'
bridge_core='M30 27H36L41 38L53 14H60L41 53Z'
def mark(kind='a', ink=orange):
 return f'<path fill="{ink}" d="{frame if kind=="a" else bridge}"/><path fill="{cyan}" d="{core if kind=="a" else bridge_core}"/>'
def outlines(text,x=58):
 result=[]
 for ch in text:
  glyph=cmap[ord(ch)]
  pen=SVGPathPen(glyphs,ntos=lambda n:f'{n:.3f}'.rstrip('0').rstrip('.') or '0')
  glyphs[glyph].draw(TransformPen(pen,(scale,0,0,-scale,x,49)))
  result.append(f'<path d="{pen.getCommands()}"/>')
  x+=font['hmtx'][glyph][0]*scale-.65
 return ''.join(result),round(x+3,2)
def svg(body,w=64,h=64,title='CloudVaultly — Aperture Core'):
 return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img"><title>{title}</title>{body}</svg>\n'
letters,width=outlines('loudVaultly')
for filename,ink in [('cloudvaultly-header.svg',orange),('cloudvaultly-footer.svg',white)]:
 (root/'public/assets/branding'/filename).write_text(svg(mark(ink=ink)+f'<g fill="{white}">{letters}</g>',width))
(root/'public/assets/branding/cloudvaultly-wordmark.svg').write_text(svg(mark()+f'<g fill="{white}">{letters}</g>',width))
(root/'public/assets/branding/cloudvaultly-compact.svg').write_text(svg(mark()))
(root/'public/assets/branding/cloudvaultly-monochrome.svg').write_text(svg(f'<path fill="{white}" d="{frame}"/><path fill="{white}" d="{core}"/>'))
icon=svg(mark(),title='CloudVaultly icon')
(root/'public/assets/icons/cloudvaultly-icon.svg').write_text(icon)
(root/'public/icon.svg').write_text(icon)
for kind in ['a','b']:
 (root/f'docs/branding/concept-{kind}.svg').write_text(svg(mark(kind)+f'<g fill="{white}">{letters}</g>',width,title='CloudVaultly — '+('Aperture Core' if kind=='a' else 'Vault Bridge')))
# Review board is separate from the transparent production assets.
board=f'''<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="960" viewBox="0 0 1440 960"><rect width="1440" height="960" fill="#000000"/><g font-family="Arial,sans-serif"><text x="80" y="74" fill="{platinum}" font-size="14" letter-spacing="3">CLOUDVAULTLY / BRAND IDENTITY</text><text x="80" y="155" fill="{white}" font-size="48">Aperture Core</text><text x="80" y="190" fill="{platinum}" font-size="17">SELECTED — a vault aperture, a compute core, a distinctive initial.</text><path d="M80 225H1360" stroke="#2A2D38"/><text x="80" y="485" fill="{platinum}" font-size="14" letter-spacing="2">HEADER / FULL COLOR</text><text x="810" y="485" fill="{platinum}" font-size="14" letter-spacing="2">FOOTER / PLATINUM</text><text x="80" y="577" fill="{platinum}" font-size="14" letter-spacing="2">COMPACT MARK / 64 · 32 · 16 PIXELS</text><text x="810" y="577" fill="{platinum}" font-size="14" letter-spacing="2">PALETTE / EXISTING SITE TOKENS</text><text x="80" y="791" fill="{white}" font-size="26">Alternate concept: Vault Bridge</text><text x="80" y="827" fill="{platinum}" font-size="16">A softer C/V interlock. Aperture Core was selected for its stronger small-size silhouette.</text></g><g transform="translate(80 290) scale(1.8)">{mark()}<g fill="{white}">{letters}</g></g><g transform="translate(810 318) scale(1.25)">{mark(ink=white)}<g fill="{white}">{letters}</g></g><g transform="translate(80 610)">{mark()}</g><g transform="translate(185 626) scale(.5)">{mark()}</g><g transform="translate(260 634) scale(.25)">{mark()}</g><g transform="translate(810 610)"><rect width="64" height="64" rx="8" fill="{orange}"/><rect x="88" width="64" height="64" rx="8" fill="{cyan}"/><rect x="176" width="64" height="64" rx="8" fill="#1A1C23" stroke="#2A2D38"/><rect x="264" width="64" height="64" rx="8" fill="{white}"/></g><g transform="translate(80 860) scale(.9)">{mark('b')}<g fill="{white}">{letters}</g></g></svg>'''
(root/'docs/branding/concepts.svg').write_text(board+'\n')
print('SVG masters generated; wordmark width:',width)
