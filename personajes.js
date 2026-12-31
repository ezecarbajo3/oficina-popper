// Los cuatro: proporciones humanas, codos y rodillas, ropa y lo que llevan en la mano.
import * as T from 'three';
import {E,PI,rb,cuerpo,esf,tubo,G,mat,lienzo,MATE,SATEN,METAL,TELA} from './base.js';
import {GENTE} from './gente.js';
const NEG='#1b1a19', ORO='#e0ad3f';
const PIEL={roughness:.62,metalness:0}, PELO={roughness:.55,metalness:0};
const ASPECTO=[
 {piel:'#d9a27a',ropa:'#201f1f',pant:'#2b2b2e',zap:'#f2f0ec',pelo:'#1d1613'},
 {piel:'#c98f68',ropa:'#a9a7a2',pant:'#33373d',zap:'#f2f0ec',pelo:'#33231a'},
 {piel:'#d3a07c',ropa:'#5a3b27',pant:'#39465a',zap:'#3b2618',pelo:'#8f8c88'},
 {piel:'#7a4b30',ropa:'#efe9dd',pant:'#4b4a44',zap:'#1f1d1b',pelo:'#15100d'}];
const basico=(c,o=1)=>new T.MeshBasicMaterial({color:c,transparent:o<1,opacity:o});
const humoT=lienzo(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'#fffc');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64)}).t;
const zT=lienzo(128,128,x=>{x.font='600 92px Figtree,Arial,sans-serif';x.textAlign='center';x.lineJoin='round';x.lineWidth=12;x.strokeStyle='#1b1a19';x.strokeText('z',64,92);x.fillStyle='#fff';x.fillText('z',64,92)}).t;
const sprite=(m,o)=>{const s=new T.Sprite(new T.SpriteMaterial({map:m,transparent:true,depthTest:false,...o}));s.renderOrder=5;s.visible=false;E.add(s);return s};
const torno=(p,sz,seg=30)=>{const g=new T.LatheGeometry(p.map(([r,y])=>new T.Vector2(r,y)),seg);g.scale(1,1,sz);g.computeVertexNormals();return g};
const tramo=(r1,r2,l)=>{const g=torno([[.001,r1*.9],[r1*.7,r1*.65],[r1,0],[(r1+r2)/2*1.03,-l*.45],[r2,-l],[r2*.7,-l-r2*.65],[.001,-l-r2*.9]].reverse(),1,18);return g};
GENTE.forEach((p,i)=>{
 const a=ASPECTO[i],g=p.g=G(E),b=p.b=G(g),PL=a.piel;
 // piernas: cadera y rodilla
 const pierna=s=>{const l=G(b,s*.105,.98,0);cuerpo(l,tramo(.108,.078,.46),a.pant,0,0,0,TELA);const r=G(l,0,-.47,0);cuerpo(r,tramo(.079,.06,.4),a.pant,0,0,0,TELA);cuerpo(r,rb(.115,.1,.29,.045),a.zap,0,-.45,.055,SATEN);cuerpo(r,rb(.12,.025,.3,.01),i<2?'#ddd9d2':NEG,0,-.492,.055);return[l,r]};
 [p.pL,p.rL]=pierna(-1);[p.pR,p.rR]=pierna(1);
 // torso: gira desde la cintura
 p.t=G(b,0,.98,0);const u=G(p.t,0,-.98,0);
 cuerpo(u,torno([[.001,-.09],[.13,-.075],[.185,0],[.182,.08]],.72),a.pant,0,.98,0,TELA);
 cuerpo(u,torno([[.188,-.02],[.192,.05],[.186,.2],[.205,.4],[.215,.53],[.19,.62],[.12,.675],[.06,.69],[.001,.69]],.64),a.ropa,0,1,0,TELA);
 cuerpo(u,tubo(.058,.066,.14),PL,0,1.72,0,PIEL);
 const corta=i===3, brazo=s=>{const l=G(u,s*.225,1.57,0);cuerpo(l,tramo(.073,.052,.29),a.ropa,0,0,0,TELA);const c=G(l,0,-.3,0);cuerpo(c,tramo(corta?.044:.054,corta?.034:.043,corta?.25:.23),corta?PL:a.ropa,0,0,0,corta?PIEL:TELA);const m=G(c,0,-.3,0);cuerpo(m,esf(.046,.78,1.15,1),PL,0,-.015,0,PIEL);cuerpo(m,rb(.055,.085,.04,.018),PL,0,-.075,.008,PIEL);cuerpo(m,rb(.018,.06,.02,.008),PL,-s*.035,-.04,.025,PIEL);return[l,c,m]};
 [p.bL,p.cL,p.manoL]=brazo(-1);let mR;[p.bR,p.cR,mR]=brazo(1);p.mano=G(mR,0,-.05,.02);
 // cabeza
 const h=p.h=G(u,0,1.76,0);
 cuerpo(h,esf(.172,.86,1.08,.98,32),PL,0,.17,0,PIEL);cuerpo(h,esf(.118,.98,.78,1),PL,0,.075,.036,PIEL);
 for(const s of[-1,1])cuerpo(h,esf(.036,.45,1,.75),PL,s*.148,.155,-.005,PIEL);
 cuerpo(h,new T.ConeGeometry(.024,.075,10).rotateX(-.28),PL,0,.15,.168,PIEL);cuerpo(h,esf(.019),PL,0,.12,.18,PIEL);
 p.ojos=[-1,1].map(s=>{const o=G(h,s*.056,.183,.149);o.add(new T.Mesh(esf(.021,1.15,.72,.5),mat('#f7f4ee',SATEN)));const n=new T.Mesh(esf(.0115,1,1.1,.6),basico('#20150f'));n.position.z=.008;o.add(n);return o});
 const oscuro=new T.Color(PL).multiplyScalar(.62).getStyle();
 for(const s of[-1,1]){const c=cuerpo(h,rb(.062,.013,.016,.006),a.pelo,s*.057,.222,.153,PELO);c.rotation.set(0,s*.3,-s*.1)}
 const boca=cuerpo(h,rb(.06,.009,.012,.004),oscuro,0,.066,.149,PIEL);
 const casco=(f,rx,k=1.07)=>{const m=new T.SphereGeometry(.172*k,32,18,0,PI*2,0,PI*f);m.scale(.89,1.08,1.02);m.rotateX(rx);return m};
 if(i===0){ // Chicha: degradé con jopo, lentes negros, camisa abierta y cadenas de oro
  cuerpo(h,casco(.47,-.45,1.045),a.pelo,0,.178,-.006,PELO);for(let k=0;k<6;k++)cuerpo(h,esf(.052,.75,.62,1.9),a.pelo,-.085+k*.034,.338+Math.sin(k/5*PI)*.02,.055,PELO).rotation.x=-.22;
  for(const s of[-1,1]){const l=cuerpo(h,rb(.095,.052,.022,.018),'#0b0b0b',s*.056,.183,.168,{roughness:.12,metalness:0});l.rotation.y=s*.18;const v=cuerpo(h,rb(.008,.012,.15,.003),ORO,s*.142,.19,.09,METAL);v.rotation.y=-s*.12}cuerpo(h,rb(.03,.008,.012,.003),ORO,0,.193,.178,METAL);
  boca.position.x=.006;boca.rotation.z=.12;cuerpo(h,esf(.011),ORO,.155,.118,.012,METAL);
  cuerpo(u,rb(.15,.52,.05,.02),'#f2efe9',0,1.33,.118,TELA);for(const s of[-1,1]){const c=cuerpo(u,rb(.075,.12,.03,.01),a.ropa,s*.095,1.64,.095,TELA);c.rotation.set(-.35,0,s*.5)}
  for(const[y,z,w,g]of[[1.585,.142,.075,.009],[1.5,.153,.088,.011],[1.42,.155,.09,.008]]){const c=new T.CatmullRomCurve3([[0,1.715,-.075],[.075,1.695,-.02],[w,1.64,.095],[w*.62,(y+1.6)/2,z-.004],[0,y,z],[-w*.62,(y+1.6)/2,z-.004],[-w,1.64,.095],[-.075,1.695,-.02]].map(v=>new T.Vector3(...v)),true);cuerpo(u,new T.TubeGeometry(c,60,g,8,true),ORO,0,0,0,METAL)}
  cuerpo(u,tubo(.042,.042,.014,32).rotateX(PI/2),ORO,0,1.385,.158,METAL);cuerpo(p.cL,tubo(.044,.044,.03,20),ORO,0,-.235,0,METAL);cuerpo(p.cR,new T.TorusGeometry(.044,.008,8,20).rotateX(PI/2),ORO,0,-.24,0,METAL)}
 if(i===1){ // Piky: gorra negra, auriculares al cuello, buzo gris
  cuerpo(h,casco(.45,-.2,1.03),a.pelo,0,.165,-.016,PELO);cuerpo(h,casco(.46,-.06,1.1),NEG,0,.19,-.002,TELA);const v=cuerpo(h,new T.CylinderGeometry(.115,.125,.014,28,1,false,-PI/2,PI),NEG,0,.236,.13,TELA);v.scale.z=1.15;v.rotation.x=.16;
  cuerpo(h,tubo(.03,.03,.008,28).rotateX(PI/2-.25),ORO,0,.3,.165,METAL);cuerpo(h,esf(.012),NEG,0,.385,0,TELA);
  cuerpo(h,esf(.05,1,.62,.5),a.pelo,0,.022,.125,PELO);cuerpo(h,rb(.075,.011,.014,.005),a.pelo,0,.092,.15,PELO);
  cuerpo(u,new T.TorusGeometry(.105,.04,12,30).rotateX(PI/2+.35),a.ropa,0,1.66,-.015,TELA);cuerpo(u,new T.TorusGeometry(.12,.013,8,30,PI*1.35).rotateZ(PI*.825).rotateX(PI/2+.4),NEG,0,1.69,.0,SATEN);for(const s of[-1,1])cuerpo(u,tubo(.047,.047,.035,24).rotateZ(PI/2).rotateY(s*.5),'#e3b23a',s*.095,1.63,.105,SATEN);
  cuerpo(u,rb(.23,.12,.03,.02),'#9d9b96',0,1.16,.115,TELA);for(const s of[-1,1])cuerpo(u,tubo(.005,.005,.13,6),'#f2efe9',s*.035,1.53,.148,TELA)}
 if(i===2){ // Rengo: canoso para atrás, bigote, campera de cuero, pucho
  cuerpo(h,casco(.5,-.62,1.05),a.pelo,0,.17,-.01,PELO);cuerpo(h,esf(.11,1.15,.95,.7),a.pelo,0,.115,-.1,PELO);for(let k=0;k<5;k++)cuerpo(h,esf(.04,.6,.42,2.5),a.pelo,-.068+k*.034,.335,.02,PELO).rotation.x=.1;
  for(const s of[-1,1]){cuerpo(h,rb(.02,.085,.045,.01),a.pelo,s*.139,.115,.035,PELO);cuerpo(h,esf(.03,1.35,.5,.6),a.pelo,s*.026,.092,.158,PELO).rotation.z=-s*.3;const l=cuerpo(h,rb(.05,.006,.008,.002),oscuro,s*.06,.152,.15,PIEL);l.rotation.z=s*.12}
  cuerpo(h,esf(.115,.95,.5,.95),'#b98e70',0,.045,.03,PIEL);
  const cu={roughness:.36,metalness:0};u.traverse(o=>{if(o.isMesh&&o.material===mat(a.ropa,TELA))o.material=mat(a.ropa,cu)});
  cuerpo(u,rb(.13,.56,.05,.02),'#eceae5',0,1.33,.118,TELA);for(const s of[-1,1]){const c=cuerpo(u,rb(.07,.2,.03,.01),'#4a2f1e',s*.09,1.56,.132,cu);c.rotation.set(-.15,0,-s*.28);cuerpo(u,rb(.012,.4,.012,.003),'#b9b9b9',s*.075,1.22,.133,METAL)}
  p.pucho=G(h,.035,.066,.155);p.pucho.rotation.set(1.42,0,-.35);cuerpo(p.pucho,tubo(.0075,.0075,.075,10),'#fff',0,.045,0);cuerpo(p.pucho,tubo(.008,.008,.025,10),'#c98a4a',0,.008,0);p.brasa=new T.Mesh(esf(.0095),basico('#ff6a2b'));p.brasa.position.y=.084;p.pucho.add(p.brasa)}
 if(i===3){ // Negro: rulos cortos, barba prolija, vincha con micrófono, camisa clara
  cuerpo(h,casco(.47,-.36,1.05),a.pelo,0,.178,-.008,PELO);for(let k=0;k<46;k++){const f=k*2.4,r=.148*Math.sqrt((k+.5)/46);cuerpo(h,esf(.026,1,1,1,8),a.pelo,Math.cos(f)*r,.345-r*r*4.1,Math.sin(f)*r*1.05-.018,PELO)}
  const bz=new T.SphereGeometry(.128,26,14,0,PI,PI*.5,PI*.44);bz.scale(1.02,.86,.98);cuerpo(h,bz,a.pelo,0,.072,.03,PELO);cuerpo(h,rb(.08,.012,.014,.005),a.pelo,0,.093,.15,PELO);cuerpo(h,rb(.052,.012,.012,.005),'#f4efe8',0,.066,.155,SATEN);
  cuerpo(h,new T.TorusGeometry(.176,.01,8,36,PI),NEG,0,.175,-.01,SATEN);for(const s of[-1,1])cuerpo(h,tubo(.042,.042,.03,24).rotateZ(PI/2),NEG,s*.163,.16,-.005,SATEN);const m=cuerpo(h,tubo(.004,.004,.15,6).rotateX(PI/2),NEG,.148,.09,.07,SATEN);m.rotation.y=-.35;cuerpo(h,esf(.012),ORO,.12,.075,.14,SATEN);
  for(const s of[-1,1]){const c=cuerpo(u,rb(.075,.05,.03,.01),a.ropa,s*.05,1.67,.075,TELA);c.rotation.set(-.4,0,s*.55)}cuerpo(u,rb(.014,.5,.012,.004),'#d8d0c0',0,1.33,.137,TELA);for(let k=0;k<5;k++)cuerpo(u,esf(.008),'#8a7a5c',0,1.15+k*.1,.143,SATEN);cuerpo(u,rb(.38,.035,.25,.015),NEG,0,.995,0,SATEN);cuerpo(p.cL,tubo(.04,.04,.03,20),NEG,0,-.23,0,SATEN)}
 const papeles=g=>{for(let k=0;k<4;k++)cuerpo(g,rb(.32,.018,.24,.004),k===3?ORO:'#fff',0,k*.02,0);g.visible=false;return g};
 p.torso=u;p.papel=papeles(G(u,0,1.2,.36));p.pila=papeles(G(E,p.dx-.25,.885,-3.3));
 p.luz=new T.PointLight('#ffd9a0',0,7,1.4);p.luz.position.set(p.dx+.4,2.7,-3.2);E.add(p.luz);
 p.zz=[0,1,2].map(()=>sprite(zT));p.humo=[0,1,2,3,4].map(()=>sprite(humoT,{depthTest:true,depthWrite:false,color:'#a3a19c'}));p.cosas={};
});
// Cosas en la mano. El origen es la palma derecha y +y queda para arriba.
const COSAS={
 mate(g){cuerpo(g,esf(.05),'#5e3620',0,.03,.03,SATEN);cuerpo(g,tubo(.036,.036,.02),'#c9c9c9',0,.07,.03,METAL);cuerpo(g,tubo(.005,.005,.13,8),'#d5d5d5',0,.12,.018,METAL).rotation.x=-.25},
 paleta(g){cuerpo(g,tubo(.085,.085,.016,28).rotateX(PI/2),'#b3261e',0,.14,0);cuerpo(g,rb(.03,.1,.022,.008),'#c69c6d',0,.03,0)},
 cuchara(g){cuerpo(g,tubo(.008,.008,.32,8),'#a9743f',0,-.06,.03);cuerpo(g,esf(.028,1,.5,1),'#a9743f',0,-.22,.03)},
 taza(g){cuerpo(g,tubo(.04,.033,.08,24),'#fff',0,.03,.03,SATEN);cuerpo(g,tubo(.034,.034,.004,24),'#3a2114',0,.069,.03)},
 bong(g){const v={roughness:.08,metalness:0};cuerpo(g,esf(.085,1,.9,1),'#5fae8c',-.1,-.14,.03,v);cuerpo(g,tubo(.026,.03,.34,20),'#86c9ab',-.1,.07,.03,v);cuerpo(g,tubo(.034,.03,.02,20),'#5fae8c',-.1,.245,.03,v);const c=cuerpo(g,tubo(.009,.009,.13,8),'#bbb',-.03,-.08,.06,METAL);c.rotation.z=-.8},
 pucho(g){cuerpo(g,tubo(.0075,.0075,.08,10).rotateX(PI/2),'#fff',0,.03,.06);const b=new T.Mesh(esf(.0095),basico('#ff6a2b'));b.position.set(0,.03,.1);g.add(b)},
 joystick(g){cuerpo(g,rb(.36,.018,.15,.012),NEG,-.2,.02,.05,SATEN);const l=new T.Mesh(rb(.22,.004,.125,.002),basico('#7cc4e8'));l.position.set(-.2,.031,.05);g.add(l);for(const s of[-1,1])cuerpo(g,tubo(.014,.014,.012),'#444',-.2+s*.145,.034,.05,SATEN)},
 cartas(g){for(let k=0;k<3;k++)cuerpo(g,rb(.075,.115,.003,.002),'#fff',-.035+k*.035,.07,.02+k*.005).rotation.z=.3-k*.3},
 pesa(g){cuerpo(g,tubo(.014,.014,.24,10).rotateZ(PI/2),'#aaa',0,0,0,METAL);for(const s of[-1,1])cuerpo(g,tubo(.07,.07,.07,24).rotateZ(PI/2),NEG,s*.12,0,0,SATEN)},
 regadera(g){cuerpo(g,tubo(.075,.085,.16,24),ORO,0,-.09,.05,SATEN);const c=cuerpo(g,tubo(.012,.017,.24,10),ORO,0,-.04,.2,SATEN);c.rotation.x=1;cuerpo(g,new T.TorusGeometry(.06,.009,8,20),ORO,0,.01,.03,SATEN).rotation.y=PI/2},
 libro(g){for(const s of[-1,1]){cuerpo(g,rb(.17,.012,.23,.003),NEG,-.2+s*.085,.02,.05).rotation.z=s*.2;cuerpo(g,rb(.16,.014,.215,.003),'#fff',-.2+s*.082,.032,.05).rotation.z=s*.2}},
 celular(g){cuerpo(g,rb(.072,.15,.01,.008),NEG,0,.05,.03,SATEN).rotation.x=-.45;const l=new T.Mesh(rb(.064,.138,.002,.001),basico('#bfe6fa'));l.position.set(0,.052,.0235);l.rotation.x=-.45;g.add(l)},
 escoba(g){cuerpo(g,tubo(.011,.011,1.25,10),'#c69c6d',0,-.2,0);cuerpo(g,rb(.3,.14,.07,.015),NEG,0,-.86,0,TELA)},
 pizza(g){cuerpo(g,new T.CylinderGeometry(.17,.17,.014,16,1,false,-.35,.7),'#e0a83c',0,.02,-.03);for(const[x,z]of[[0,.06],[.03,.1],[-.03,.1]])cuerpo(g,tubo(.015,.015,.005,12),'#a8321f',x,.029,z)},
 lupa(g){cuerpo(g,new T.TorusGeometry(.055,.008,10,28),'#777',0,.13,0,METAL);cuerpo(g,tubo(.01,.012,.1,10),NEG,0,.03,0,SATEN);const v=new T.Mesh(new T.CircleGeometry(.052,24),basico('#e6f5fb',.4));v.position.y=.13;g.add(v)}};
function guitarra(p){const g=G(p.torso,.02,1.18,.24);g.rotation.set(-.12,0,.3);const m={roughness:.25,metalness:0};cuerpo(g,tubo(.165,.165,.08,36).rotateX(PI/2),'#a9652c',-.15,0,0,m);cuerpo(g,tubo(.125,.125,.08,36).rotateX(PI/2),'#a9652c',.05,0,0,m);cuerpo(g,tubo(.05,.05,.004,28).rotateX(PI/2),'#14100d',-.04,0,.041);cuerpo(g,rb(.52,.042,.02,.006),'#3b2618',.4,0,.035,SATEN);cuerpo(g,rb(.11,.065,.018,.006),NEG,.7,0,.03,SATEN);cuerpo(g,rb(.02,.09,.012,.003),NEG,-.2,0,.045,SATEN);return g}
export function lleva(p,cosa){if(p.cosa===cosa)return;if(p.cosa)p.cosas[p.cosa].visible=false;p.cosa=cosa;if(cosa){(p.cosas[cosa]??=cosa==='guitarra'?guitarra(p):(()=>{const g=G(p.mano);COSAS[cosa](g);return g})()).visible=true}}
