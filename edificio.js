// Planta: agencia de un solo ambiente, 23 x 14,6, en el último piso. Atrás los cuatro puestos; adelante cocina, juego, living y vitrina.
import * as T from 'three';
import {E,PI,pon,rb,caja,cil,lienzo,placa,obst,cierra,corre,MATE,SATEN,METAL,TELA,PANO,CUERO,MADERA,MARMOL,YESO,LACA} from './base.js';
import {GENTE} from './gente.js';
const BL='#f3f0ea', NEG='#1b1a19', GRA='#2d2b2a', ORO='#d2a23c', ROB='#c69c6d', GRIS='#b9b4ab', AM='#e3b23a';
export const cielo=new T.MeshBasicMaterial({color:'#cfe6f5',toneMapped:false});
export const vidrio=new T.MeshStandardMaterial({color:'#dfeaea',roughness:.08,metalness:0,transparent:true,opacity:.16,depthWrite:false});
let DX=0,DZ=0;const mover=(x=0,z=0)=>{DX=x;DZ=z;corre(x,z)};
const cristal=(w,h,d,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),vidrio);m.position.set(x+DX,y+h/2,z+DZ);E.add(m)};
// base y piso de roble
caja(23.9,.4,15.5,'#e4dfd5',0,-.46,.3,.04);caja(23.96,.06,15.56,NEG,0,-.5,.3,.02);
{const L=lienzo(2048,1024,(x,w,h)=>{let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;const f=h/44;for(let j=0;j<44;j++){let a=-r()*300;while(a<w){const l=170+r()*150,t=r();x.fillStyle=`hsl(${33+t*4} ${17+t*6}% ${62+r()*5}%)`;x.fillRect(a,j*f,l,f);x.globalAlpha=.07;for(let k=0;k<9;k++){x.fillStyle=r()>.5?'#5d3f22':'#fff';x.fillRect(a+r()*l*.4,j*f+r()*f,l*(.3+r()*.6),1)}x.globalAlpha=.2;x.fillStyle='#6d4e30';x.fillRect(a,j*f,1.3,f);x.globalAlpha=1;a+=l}x.globalAlpha=.2;x.fillStyle='#6d4e30';x.fillRect(0,j*f,w,1.2);x.globalAlpha=1}});
 const p=new T.Mesh(new T.PlaneGeometry(23,14.6),new T.MeshStandardMaterial({map:L.t,roughness:.34,envMapIntensity:.7}));p.rotation.x=-PI/2;p.position.set(0,.001,.3);p.receiveShadow=true;E.add(p);caja(23,.06,14.6,ROB,0,-.065,.3,.01)}
// paredes
caja(23.5,3.5,.24,BL,0,0,-7.12,.02,YESO);caja(23.5,.06,.27,NEG,0,3.5,-7.12,.01);caja(23,.1,.03,NEG,0,0,-6.99,.005);
for(const s of[-1,1]){caja(.24,3.5,2.6,BL,s*11.62,0,-5.7);caja(.24,.75,12,BL,s*11.62,0,1.6);caja(.27,.06,12,NEG,s*11.62,.75,1.6,.01);caja(.27,.06,2.6,NEG,s*11.62,3.5,-5.7,.01);
 cristal(.04,2.3,11.9,s*11.62,.8,1.6);caja(.09,.06,12,NEG,s*11.62,3.08,1.6,.01);for(const z of[-4.35,-1.4,1.6,4.6,7.55])caja(.09,2.3,.06,NEG,s*11.62,.8,z,.01);obst(s*11.5,0,.2,16)}
obst(0,-7,23,.4);cristal(23.2,.75,.03,0,.02,7.64);caja(23.3,.04,.06,NEG,0,.77,7.64,.01,SATEN);for(let i=0;i<9;i++)caja(.04,.78,.04,NEG,-11.6+i*2.9,0,7.64,.008,SATEN);
// logo central sobre listones negros
for(let i=0;i<14;i++)caja(.085,3.42,.09,NEG,-1.17+i*.18,.04,-6.93,.01);
const L=new T.TextureLoader().load('logo.jpg');L.colorSpace=T.SRGBColorSpace;L.anisotropy=8;
pon(new T.CylinderGeometry(.98,.98,.08,64),ORO,0,2.15,-6.8,0,PI/2,0,METAL);{const c=new T.Mesh(new T.CircleGeometry(.94,64),new T.MeshBasicMaterial({map:L}));c.position.set(0,2.15,-6.75);E.add(c)}
// mamparas de vidrio
for(const x of[-5.75,5.75]){const z0=-6.95,d=-2.3-z0;cristal(.04,2.4,d,x,.05,z0+d/2);caja(.05,.05,d,NEG,x,0,z0+d/2,.01);caja(.05,.05,d,NEG,x,2.45,z0+d/2,.01);for(const z of[z0,z0+d/2,-2.3])caja(.05,2.5,.05,NEG,x,0,z,.01);obst(x,z0+d/2,.1,d,.25)}
const silla=(x,z)=>{cil(.035,.035,.36,'#888',x,.12,z,METAL,12);for(let i=0;i<5;i++){const a=i*1.257+.3;pon(rb(.05,.035,.36,.015),GRA,x+Math.sin(a)*.17,.1,z+Math.cos(a)*.17,a,0,0,SATEN);pon(new T.SphereGeometry(.04,12,8),NEG,x+Math.sin(a)*.34,.045,z+Math.cos(a)*.34)}caja(.62,.09,.58,GRA,x,.47,z,.04,CUERO);pon(rb(.56,.72,.06,.05),GRA,x,.98,z-.33,0,-.1,0,CUERO);for(const s of[-1,1]){caja(.05,.03,.32,NEG,x+s*.35,.74,z,.012,SATEN);caja(.03,.24,.05,NEG,x+s*.35,.5,z-.08,.01,SATEN)}};
const mesa=(x,z,w,d,tapa=BL)=>{caja(w,.05,d,tapa,x,.83,z,.012,LACA);for(const i of[-1,1]){for(const j of[-1,1])caja(.045,.83,.045,NEG,x+i*(w/2-.08),0,z+j*(d/2-.08),.01,SATEN);caja(.045,.045,d-.2,NEG,x+i*(w/2-.08),.78,z,.01,SATEN)}};
const planta=(x,z,k=1,s=1)=>{cil(.27*k,.2*k,.52*k,s>1?NEG:BL,x,0,z,SATEN);cil(.245*k,.245*k,.02,'#3a2a1e',x,.51*k,z);let a=s*7919;const r=()=>(a=a*16807%2147483647)/2147483647;for(let t=0;t<4;t++)pon(new T.CylinderGeometry(.014,.022,1.0*k,6),'#5e4a35',x+(r()-.5)*.16,.98*k,z+(r()-.5)*.16,0,(r()-.5)*.25,(r()-.5)*.25);
 for(let i=0;i<62;i++){const g=new T.SphereGeometry(.17*k,8,6);g.scale(.46,.07,1);g.translate(0,0,.15*k);const f=i*2.4,h=.72+i/62*.98,R=.3*Math.sin((i/62)*PI*.86+.35);pon(g,['#2f4a33','#3b5a3d','#4a6b46','#27402c'][i%4],x+Math.sin(f)*R*k,h*k,z+Math.cos(f)*R*k,f,-.35+r()*.9,0,SATEN)}obst(x,z,.45,.45,.2)};
const pared=[];
const texto=(t,w,h,px,c)=>lienzo(w,h,x=>{x.fillStyle=c;x.textAlign='center';x.textBaseline='middle';x.font=`600 ${px}px Cinzel,Georgia,serif`;x.letterSpacing='4px';x.fillText(t,w/2,h/2)}).t;
export const PANT=GENTE.map((p,i)=>{const x=p.cx=-8.625+5.75*i;p.x0=x-2.9;p.dx=x;
 caja(3.02,1.74,.06,NEG,x,1.18,-6.94,.02,SATEN);const S=lienzo(640,360);const m=placa(2.94,1.654,S.t,x,2.05,-6.9);
 placa(2.85,.36,texto(['Guion','Edición','Revisión','Comentarios'][i],760,96,60,'#8a6a22'),x,3.2,-6.97);
 caja(3.6,.02,2.7,'#9a958c',x,0,-4.3,.008,PANO);
 silla(x,-4.62);mesa(x,-3.55,2.5,1.05);obst(x,-3.55,2.5,1.05);obst(x,-4.8,.7,.8,.15);
 // lámpara de escritorio
 const lx=x+1.02;cil(.09,.09,.02,NEG,lx,.88,-3.35,SATEN);pon(new T.CylinderGeometry(.011,.011,.5,8),NEG,lx,1.13,-3.35,0,0,0,SATEN);pon(rb(.36,.025,.05,.01),ORO,lx-.15,1.38,-3.35,0,0,0,METAL);
 return S});
const monitor=(x,z,w=.95)=>{caja(w,.54,.035,NEG,x,1.05,z,.012,SATEN);caja(.05,.2,.03,'#777',x,.9,z+.02,.01,METAL);caja(.26,.012,.18,'#777',x,.88,z,.005,METAL)};
const notebook=(x,z)=>{caja(.52,.018,.36,'#b8b8b8',x,.885,z,.008,METAL);pon(rb(.52,.35,.014,.008),'#b8b8b8',x,1.06,z+.2,0,.22,0,METAL)};
{const[a,b,c,d]=GENTE.map(p=>p.cx);
 notebook(a-.05,-3.78);for(let i=0;i<4;i++)caja(.3,.02,.42,i%2?'#fff':'#eee9df',a-.85,.885+i*.021,-3.55,.004,MATE,(i%3-1)*.08);cil(.05,.045,.11,NEG,a+.55,.885,-3.7,SATEN);
 monitor(b-.5,-3.3,.96);monitor(b+.5,-3.3,.96);caja(.6,.02,.2,GRA,b,.885,-3.88,.008,SATEN);for(const s of[-1,1])caja(.16,.3,.18,NEG,b+s*1.13,.885,-3.55,.02);
 caja(.62,.03,.42,NEG,c-.35,.885,-3.7,.01);for(let i=0;i<8;i++)cil(.055,.055,.014,i%3?'#d9ae4a':'#cfd2d6',c-.53+(i%4)*.12,.917,-3.78+(i/4|0)*.15,METAL,24);notebook(c+.4,-3.6);
 monitor(d,-3.3,1.25);for(let i=0;i<3;i++)caja(.13,.016,.27,[NEG,'#fff',NEG][i],d-1.02+i*.19,.885,-3.6,.008,SATEN)}
planta(-10.95,-6.3,1.05,3);planta(-5.2,-6.35,.95,4);planta(5.2,-6.35,.95,5);planta(10.95,-6.3,1.05,6);
// cocina
mover(2.5);
caja(.75,2.4,4.6,NEG,-13.55,0,3.6,.015,SATEN);for(let i=0;i<4;i++)caja(.012,2.28,.012,'#444',-13.17,.06,1.9+i*1.13+.02,.002);caja(.03,.95,1.9,'#d9b183',-13.165,1,3,.005,MADERA);obst(-13.5,3.6,.75,4.6,.2);
caja(3.7,.9,1.05,'#d9b183',-10.9,0,3.7,.015,MADERA);caja(3.86,.06,1.2,'#4a4745',-10.9,.9,3.7,.012,MARMOL);caja(3.72,.06,1.07,NEG,-10.9,0,3.7,.01);obst(-10.9,3.7,3.8,1.15);
caja(.75,.008,.5,'#0c0c0c',-11.9,.951,3.68,.003,SATEN);cil(.17,.16,.2,'#c9c6c0',-11.98,.957,3.68,METAL);cil(.178,.178,.02,'#8a8883',-11.98,1.155,3.68,METAL);
caja(.3,.36,.38,'#c9c6c0',-10.35,.95,3.85,.03,METAL);cil(.045,.035,.08,'#fff',-10.35,.95,3.55,SATEN,20);
for(const x of[-11.6,-10.2]){cil(.19,.19,.05,ROB,x,.64,4.75,SATEN);cil(.018,.018,.64,NEG,x,0,4.75,SATEN,10);cil(.18,.2,.02,NEG,x,0,4.75,SATEN)}obst(-10.9,4.75,1.9,.4,.1);
// mesa redonda
cil(.72,.72,.04,'#d9b183',-10.7,.8,6.45,MADERA,48);cil(.04,.04,.8,NEG,-10.7,0,6.45,SATEN);cil(.34,.36,.02,NEG,-10.7,0,6.45,SATEN);obst(-10.7,6.45,1.4,1.3,.12);
for(const s of[-1,1]){caja(.5,.05,.5,ROB,-10.7+s*1.22,.5,6.45,.02,SATEN);pon(rb(.04,.42,.48,.02),ROB,-10.7+s*1.47,.84,6.45,0,0,-s*.12,SATEN);for(const a of[-1,1])for(const b of[-1,1])cil(.014,.014,.5,NEG,-10.7+s*1.22+a*.2,0,6.45+b*.2,SATEN,8)}
for(let i=0;i<5;i++)caja(.1,.003,.15,'#fff',-10.9+i*.1,.841,6.4+(i%2)*.14,.001,MATE,i*.5);
// ping-pong
mover(1.7);
caja(3,.05,1.65,'#1f3a34',-4.6,.83,3.2,.01,{roughness:.3,metalness:0});caja(3,.004,.03,'#fff',-4.6,.88,3.2,.001);for(const s of[-1,1]){caja(3,.004,.025,'#fff',-4.6,.88,3.2+s*.81,.001);caja(.025,.004,1.65,'#fff',-4.6+s*1.48,.88,3.2,.001);caja(.06,.83,1.1,NEG,-4.6+s*1.05,0,3.2,.01,SATEN)}caja(.012,.17,1.8,'#efece6',-4.6,.88,3.2,.004);obst(-4.6,3.2,3,1.65);
// rincón de entrenamiento
mover(.6);
caja(2.4,.03,1.05,GRA,-5.2,0,6.3,.012,TELA);for(const s of[0,.3]){pon(new T.CylinderGeometry(.016,.016,.3,10),'#aaa',-3.6+s,.09,6.1,0,PI/2,0,METAL);for(const e of[-.13,.13])pon(new T.CylinderGeometry(.085,.085,.08,24),NEG,-3.6+s,.09,6.1+e,0,PI/2,0,SATEN)}
// logo en el piso
mover(.65);
cil(1.3,1.3,.012,ORO,-1.25,0,5.9,METAL,72);{const c=new T.Mesh(new T.CircleGeometry(1.26,72),new T.MeshStandardMaterial({map:L,roughness:.22}));c.rotation.x=-PI/2;c.position.set(-.6,.016,5.9);c.receiveShadow=true;E.add(c)}
// living
mover(1.4);
caja(5.2,.025,3.6,'#ddd6c9',3,.0,3.9,.01,PANO);
caja(3.7,.2,1.05,GRA,2.6,.14,2.75,.05,CUERO);caja(3.7,.55,.26,GRA,2.6,.3,2.3,.09,CUERO);for(const s of[-1,1])caja(.24,.42,1.05,GRA,2.6+s*1.75,.2,2.75,.08,CUERO);for(const s of[-1,0,1])caja(1.06,.2,.78,'#383533',2.6+s*1.08,.33,2.86,.07,CUERO);for(const a of[-1.7,1.7])for(const b of[2.35,3.15])cil(.02,.02,.15,NEG,2.6+a,0,b,SATEN,8);pon(rb(.46,.42,.13,.06),AM,1.2,.72,2.56,.15,-.25,0,CUERO);obst(2.6,2.7,3.7,1.1);
cil(.62,.62,.045,'#e9e6e0',2.5,.36,4.55,MARMOL,56);cil(.5,.44,.34,NEG,2.5,.02,4.55,SATEN,40);obst(2.5,4.55,1.1,1.1,.12);caja(.34,.03,.26,NEG,2.35,.395,4.5,.005,MATE,.3);caja(.3,.025,.22,AM,2.36,.425,4.5,.005,MATE,.15);
// sillón individual
{const x=5.35,z=3.55,r=-.75,f=(dx,dz)=>[x+dx*Math.cos(r)+dz*Math.sin(r),z-dx*Math.sin(r)+dz*Math.cos(r)];const c=(w,h,d,co,dx,y,dz,q,rx=0)=>{const[a,b]=f(dx,dz);pon(rb(w,h,d,q),co,a,y+h/2,b,r,rx,0,PANO)};c(.95,.3,.85,AM,0,.2,0,.08);c(.95,.66,.2,AM,0,.32,-.42,.09,-.12);for(const s of[-1,1])c(.18,.42,.85,AM,s*.45,.2,0,.07);obst(x,z,.8,.8,.12)}
cil(.33,.33,.4,'#a8a297',-.85,.02,2.6,PANO,44);
// vitrina de museo
mover(1,.9);
caja(2.5,.78,.75,NEG,8.4,0,4.8,.012,LACA);caja(2.4,.02,.66,'#3a3027',8.4,.78,4.8,.004,TELA);for(let i=0;i<18;i++)cil(.075,.075,.016,['#d9ae4a','#cfd2d6','#b87f4c'][i%3],7.4+(i%9)*.25,.8,4.65+(i/9|0)*.28,METAL,28);cristal(2.46,.32,.71,8.4,.79,4.8);obst(8.4,4.8,2.5,.75);
// botón de publicar
mover();
caja(.4,1,.4,NEG,0,0,.15,.012,SATEN);cil(.13,.13,.05,ORO,0,1,.15,METAL);obst(0,.15,.4,.4,.25);
// puestos libres
mesa(9.75,1.7,2.2,1);obst(9.75,1.7,2.2,1);mover(-2.35,-2.45);
{caja(.62,1.3,.05,NEG,10.35,0,3.75,.01,SATEN);const t=lienzo(320,640,(x,w,h)=>{x.fillStyle='#efd9a2';x.textAlign='center';x.font='600 40px Cinzel,Georgia,serif';x.fillText('Próxima',w/2,250);x.fillText('mente',w/2,298);x.fillStyle='#d8d2c6';x.font='400 32px Figtree,sans-serif';x.fillText('Compras',w/2,380);x.fillText('Publicidad',w/2,424)}).t;placa(.6,1.2,t,10.35,.67,3.782);obst(10.35,3.75,.6,.1,.2)}
// macetas y cenicero
mover();
planta(-10.8,-.6,1.1,8);planta(10.95,7,1.05,9);planta(10.9,-2.2,1.05,10);
cil(.1,.1,.7,NEG,10.6,0,-.6,SATEN);cil(.1,.1,.012,'#999',10.6,.7,-.6,METAL);obst(10.6,-.6,.2,.2,.1);
// lámparas de pie: dan la luz de noche
export const focos=[];for(const[x,z]of[[-6.1,6.95],[1.65,1.75],[7.6,5.1]]){cil(.17,.17,.02,NEG,x,0,z,SATEN);cil(.014,.014,2.2,NEG,x,0,z,SATEN,10);const m=new T.Mesh(new T.SphereGeometry(.17,28,20),new T.MeshStandardMaterial({color:'#fff6e2',emissive:'#ffdfa3',emissiveIntensity:0,roughness:.6}));m.position.set(x,2.33,z);E.add(m);const l=new T.PointLight('#ffd9a0',0,13,1.3);l.position.set(x,2.5,z+.3);E.add(l);focos.push([m,l]);obst(x,z,.2,.2,.15)}
cierra();
