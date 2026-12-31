#!/usr/bin/env python3
"""Aviso en vivo a la oficina. Nunca frena el trabajo: si algo falla, sale igual con 0.
  estado.py piky empieza "Editando" "Armando el video 1 de 6"
  estado.py piky paso    "Editando" "Armando el video 2 de 6"
  estado.py piky termina rengo        (a quién le lleva el trabajo; 'salida' si se publicó; nada si no pasa a nadie)
  estado.py piky falla   "Editando" "No se pudo grabar la voz"
La página es PÚBLICA: nunca poner clientes, mensajes, montos ni costos."""
import sys,json,base64,subprocess,datetime as d,time
R='ezecarbajo3/oficina-popper';A='estado.json'
def gh(*a,entra=None):
    p=subprocess.run(['gh','api',*a],input=entra,capture_output=True,text=True,timeout=25)
    if p.returncode: raise RuntimeError((p.stdout+p.stderr)[:300])
    return json.loads(p.stdout)
def aplica(E,q,accion,resto):
    ya=d.datetime.now(d.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ');g=E.setdefault('agentes',{});h=E.setdefault('historia',[]);v=g.get(q,{})
    pal=(resto[0] if resto else '')[:24];det=(resto[1] if len(resto)>1 else '')[:60];ab=next((x for x in reversed(h) if x['q']==q and not x.get('b')),None)
    if accion=='termina':
        g[q]={'on':False,'al':ya,'para':pal or None}
        if ab: ab['b']=ya;ab['para']=pal or None
    else:
        if accion=='empieza' and ab: ab['b']=v.get('al',ya);ab=None
        if not ab: ab={'q':q,'a':ya,'pasos':[]};h.append(ab)
        ab['pasos'].append([ya,pal,det]);g[q]={'on':True,'al':ya,'palabra':pal,'detalle':det,'falla':accion=='falla'}
    E['historia']=h[-40:];return E
def main():
    q,accion,*resto=sys.argv[1:]
    if q not in('chicha','piky','rengo','negro') or accion not in('empieza','paso','termina','falla'): raise SystemExit(__doc__)
    for n in range(4):
        try:
            f=gh(f'repos/{R}/contents/{A}?ref=estado');E=aplica(json.loads(base64.b64decode(f['content'])),q,accion,resto)
            gh('-X','PUT',f'repos/{R}/contents/{A}','--input','-',entra=json.dumps({'message':f'{q}: {accion}','branch':'estado','sha':f['sha'],'content':base64.b64encode(json.dumps(E,ensure_ascii=False).encode()).decode()}))
            print('avisado');return
        except Exception as e: err=e;time.sleep(1+n)
    print('no se pudo avisar, seguí igual:',err)
if __name__=='__main__': main()
