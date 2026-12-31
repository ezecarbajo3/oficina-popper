#!/usr/bin/env python3
"""Correr antes de cada push: le pone versión a los archivos para que el navegador no muestre los viejos."""
import re,json,hashlib,pathlib
D=pathlib.Path(__file__).parent;J=sorted(p.name for p in D.glob('*.js'))
s=(D/'index.html').read_text();h=lambda b:hashlib.sha1(b).hexdigest()[:8]
limpio=re.sub(r'<meta name="version"[^>]*>\n','',s);limpio=re.sub(r'"\./\w+\.js":"[^"]*",','',limpio);limpio=re.sub(r'(src="oficina\.js)[^"]*"',r'\1"',limpio)
v={n:h((D/n).read_bytes()) for n in J};total=h((limpio+json.dumps(v)).encode())
s=limpio.replace('<title>',f'<meta name="version" content="{total}">\n<title>',1)
s=s.replace('{"imports":{','{"imports":{'+''.join(f'"./{n}":"./{n}?v={v[n]}",' for n in J if n!='oficina.js'),1).replace('src="oficina.js"',f'src="oficina.js?v={v["oficina.js"]}"')
(D/'index.html').write_text(s);print('versión',total)
