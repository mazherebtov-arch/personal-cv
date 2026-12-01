"""Self-host the requested Google Fonts, with a content-specific CJK subset."""
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlencode
import json
import re

root = Path(__file__).resolve().parent.parent
dest = root / 'assets' / 'fonts'
dest.mkdir(exist_ok=True)
agent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

def get(url):
    with urlopen(Request(url, headers={'User-Agent': agent}), timeout=60) as response:
        return response.read()

source = '\n'.join((root / file).read_text(encoding='utf-8') for file in ['content.js','index.html','interface.js','examples/catalog.js','examples/viewer.js'])
source += '\n'.join(file.read_text(encoding='utf-8') for pattern in ['*/index.html','*/manifest.js'] for file in (root/'examples').glob(pattern))
cjk = ''.join(sorted(set(c for c in source if '\u3000' <= c <= '\u9fff' or '\uff00' <= c <= '\uffef' or '\u2010' <= c <= '\u206f')))
latin = ''.join(chr(i) for i in range(32, 127)) + '₽·×'
faces, origins = [], []
for family, slug, text in [('Manrope', 'manrope', None), ('Noto Sans SC', 'noto-sans-sc', latin + cjk)]:
    params = {'family': family + ':wght@400..800', 'display': 'swap'}
    if text:
        params['text'] = text
    url = 'https://fonts.googleapis.com/css2?' + urlencode(params)
    css = get(url).decode('utf-8')
    urls = list(dict.fromkeys(re.findall(r'url\((https:[^)]+)\)', css)))
    if not urls:
        raise RuntimeError('No font source for ' + family)
    for i, remote in enumerate(urls):
        name = f'{slug}-{i}.woff2'
        data = get(remote)
        (dest / name).write_bytes(data)
        css = css.replace(remote, name)
        origins.append({'family': family, 'file': name, 'source': remote, 'bytes': len(data)})
    faces.append(css)
    licence = f'https://raw.githubusercontent.com/google/fonts/main/ofl/{slug.replace("-", "")}/OFL.txt'
    (dest / f'{slug}-OFL.txt').write_bytes(get(licence))
(dest / 'fonts.css').write_text('\n'.join(faces), encoding='utf-8')
(dest / 'sources.json').write_text(json.dumps({'provider': 'Google Fonts', 'display': 'swap', 'cjkCharacters': len(cjk), 'files': origins}, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({'files': len(origins), 'bytes': sum(o['bytes'] for o in origins), 'cjkCharacters': len(cjk)}, ensure_ascii=False))
