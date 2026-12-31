#!/usr/bin/env python3
"""Aviso en vivo a la oficina. Nunca frena el trabajo: si algo falla, sale igual con 0.
  estado.py piky empieza "Editando" "Armando el video 1 de 6"
  estado.py piky paso    "Editando" "Armando el video 2 de 6"
  estado.py piky termina rengo        (a quién le lleva el trabajo; 'salida' si se publicó; nada si no pasa a nadie)
  estado.py piky falla   "Editando" "No se pudo grabar la voz"
La página es PÚBLICA: nunca poner clientes, mensajes, montos ni costos."""
import sys,os,json,subprocess,datetime as d,time
REPO='https://github.com/ezecarbajo3/oficina-popper';COPIA=os.path.expanduser('~/.cache/oficina-estado')
def git(*a):
    p=subprocess.run(['git',*a],capture_output=True,text=True,timeout=40)
    if p.returncode: raise RuntimeError((p.stderr or p.stdout).strip()[-250:])
def trae():
    if not os.path.isdir(COPIA+'/.git'):
        os.makedirs(os.path.dirname(COPIA),exist_ok=True);git('clone','-q','--depth','1','--single-branch','-b','estado',REPO,COPIA)
    else: git('-C',COPIA,'fetch','-q','--depth','1','origin','estado');git('-C',COPIA,'reset','-q','--hard','FETCH_HEAD')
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
            trae();F=COPIA+'/estado.json';E=aplica(json.load(open(F)),q,accion,resto)
            with open(F,'w') as f: json.dump(E,f,ensure_ascii=False,indent=1)
            git('-C',COPIA,'-c','user.name=Oficina Popper','-c','user.email=noreply@anthropic.com','commit','-qam',f'{q}: {accion}')
            git('-C',COPIA,'push','-q','origin','HEAD:estado')
            print('avisado');return
        except Exception as e: err=e;time.sleep(1+n)
    print('no se pudo avisar, seguí igual:',err)
if __name__=='__main__': main()
