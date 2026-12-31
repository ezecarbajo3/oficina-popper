import * as T from 'three';
import {MapControls} from 'three/addons/controls/MapControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {E,PI,cuerpo,esf,tubo,G,camino,mat,SATEN,METAL,TELA} from './base.js';
import {GENTE,AGENDA,NOCHE,REPO} from './gente.js';
import {cielo,PANT,focos,vidrio} from './edificio.js';
import {lleva} from './personajes.js';
import {entorno,SUELO} from './ciudad.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {ACCIONES,POR,reparte} from './acciones.js';
const $=i=>document.getElementById(i), quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hhmm=m=>{m=((Math.floor(m)%1440)+1440)%1440;return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')};
const minMdq=d=>Math.floor(+d/6e4)-180; // Mar del Plata es UTC-3 todo el año

/* ---------- Escena, luces ---------- */
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.NeutralToneMapping;document.body.prepend(R.domElement);
const pm=new T.PMREMGenerator(R);E.environment=pm.fromScene(new RoomEnvironment(),.04).texture;E.background=new T.Color('#e8e4dc');
const C=new T.PerspectiveCamera(19,1,2,900), hemi=new T.HemisphereLight('#ffffff','#cbb89c',.6), sol=new T.DirectionalLight('#fff3df',2.2);
sol.position.set(-9,17,11);sol.castShadow=true;sol.shadow.mapSize.set(4096,4096);Object.assign(sol.shadow.camera,{left:-19,right:19,top:15,bottom:-15,near:1,far:50});sol.shadow.bias=-.0004;sol.shadow.normalBias=.02;sol.shadow.radius=5;
const alarma=new T.PointLight('#ff2a1a',0,9,1);E.add(hemi,sol,alarma);

/* ---------- Cosas sueltas que se mueven ---------- */
const gato=G(E,5.9,0,6.35);{const c='#3a3836';cuerpo(gato,esf(.13,1,.72,1.55),c,0,.1,0,TELA);cuerpo(gato,esf(.085),c,.02,.16,.2,TELA);for(const s of[-1,1])cuerpo(gato,new T.ConeGeometry(.028,.06,8),c,.02+s*.045,.245,.2,TELA);gato.cola=G(gato,0,.07,-.17);cuerpo(gato.cola,new T.CapsuleGeometry(.02,.24,6,10).rotateX(PI/2).translate(0,0,-.13),c,0,0,0,TELA)}gato.rotation.y=-.9;
const pelotita=cuerpo(E,esf(.03,1,1,1,14),'#fff');pelotita.visible=false;
const pelota=cuerpo(E,esf(.115),'#f5f3ee',0,0,0,SATEN);for(let i=0;i<12;i++){const f=i*2.4,y=1-2*(i+.5)/12,r=Math.sqrt(1-y*y);cuerpo(pelota,esf(.03,1,1,1,8),'#1b1a19',Math.cos(f)*r*.092,y*.092,Math.sin(f)*r*.092,SATEN)}
const monedas=[...Array(28)].map(()=>{const m=cuerpo(E,tubo(.075,.075,.016,28),'#dcae45',0,0,0,METAL);m.visible=false;m.v=new T.Vector3();return m});
const festejo=()=>monedas.forEach((m,i)=>{m.visible=true;m.position.set(0,1.15,.15);const a=i*2.4;m.v.set(Math.cos(a)*(.6+i%3*.6),4+i%4*.8,Math.sin(a)*(.6+i%3*.6));m.vida=2.8});

/* ---------- Dónde va cada uno ---------- */
// destino = {t:'mesa'|'accion', id, k}
const clave=d=>d.t==='mesa'?'mesa':d.id+d.k;
function sitio(p,d){if(d.t==='mesa'||d.id==='zzz')return{x:p.dx,z:-4.52,r:0,ac:[p.dx+1,-4.75]};const a=POR[d.id],[x,z,r]=a.l[d.k%a.l.length];return{x,z,r,ac:a.ac&&!(d.id==='leer'&&d.k===3)?a.ac:d.id==='leer'?[6,4.35]:[x,z]}}
const TAM=1.14; // escala de los personajes
const LIBRE={t:'accion',id:'zzz',k:0};
GENTE.forEach((p,i)=>{p.i=i;p.cola=[];p.g.scale.setScalar(TAM);p.fase=i*2.3;p.v={};
 const tag=p.tag=document.createElement('button');tag.className='tag';tag.setAttribute('aria-label','Acercarse a '+p.nombre);tag.append(Object.assign(document.createElement('b'),{innerHTML:p.nombre+' <i>('+p.rol+')</i>'}),p.tagT=document.createElement('span'));document.body.append(tag);tag.onclick=()=>seguir(i);const f=p.fila=document.createElement('button');f.append(tag.firstChild.cloneNode(true),p.filaT=document.createElement('span'));f.onclick=()=>seguir(i);$('equipo').append(f);coloca(p,LIBRE)});
function coloca(p,d){const s=sitio(p,d);p.g.position.set(s.x,0,s.z);p.g.rotation.y=s.r;p.d=p.en=d;p.cola=[];p.papel.visible=false;p.apuro=false}
function manda(p,d,para){
 const o=p.g.position; let x=o.x,z=o.z; const c=[], ir=(bx,bz)=>{c.push(...camino(x,z,bx,bz),[bx,bz]);x=bx;z=bz};
 const sienta=e=>e.t==='mesa'||e.id==='zzz';
 if(p.en&&sienta(p.en)&&sienta(d)&&para==null){p.d=d;p.en=d;return} // ya está en su escritorio
 if(p.en){const a=sitio(p,p.en).ac;c.push(a);[x,z]=a}p.en=null;if(d.t!=='mesa')p.pila.visible=false;
 p.apuro=d.t==='mesa'||para!=null;
 if(para!=null){p.papel.visible=true;const q=GENTE[para];
  if(q){ir(q.dx,-2.6);c.push({mira:PI},()=>{p.papel.visible=false;q.pila.visible=true},{espera:.6})}else{ir(0,-.7);c.push({mira:0},()=>{p.papel.visible=false;festejo()},{espera:1.6})}}
 else if(d.t!=='mesa')c.unshift({espera:(p.i*1.7)%4});
 const s=sitio(p,d);ir(...s.ac);c.push({llega:d});p.cola=c;p.d=d}
const giro=(a,b,k)=>{let d=(b-a+PI)%(2*PI);if(d<0)d+=2*PI;return a+(d-PI)*k};
const w3=new T.Vector3(), CERO={y:0,rx:0,w:0,l:0,l2:0,r:.06,r2:.06,h1:0,h2:0,e1:0,e2:0,z1:.08,z2:.08,hx:0,hy:0,gy:0,cr:0};
const brazo=a=>a>-.45?[a,-.18]:[a*.45,a*.75];
function mueve(p,dt,t){
 let anda=false,o=p.cola[0]; while(typeof o==='function'){o();p.cola.shift();o=p.cola[0]}
 const P=p.g.position;
 if(Array.isArray(o)){const dx=o[0]-P.x,dz=o[1]-P.z,d=Math.hypot(dx,dz),s=(p.i===2?.84:1)*(p.apuro?3.4:2.1)*dt;anda=true;if(d>.05)p.g.rotation.y=giro(p.g.rotation.y,Math.atan2(dx,dz),1-Math.exp(-10*dt));if(d<=s){P.x=o[0];P.z=o[1];p.cola.shift()}else{P.x+=dx/d*s;P.z+=dz/d*s}}
 else if(o?.mira!=null){p.g.rotation.y=giro(p.g.rotation.y,o.mira,1-Math.exp(-10*dt));if(Math.abs(giro(p.g.rotation.y,o.mira,1)-p.g.rotation.y)<.05)p.cola.shift()}
 else if(o?.espera!=null){if((o.espera-=dt)<=0)p.cola.shift()}
 else if(o?.llega){const s=sitio(p,o.llega),k=1-Math.exp(-7*dt);p.en=o.llega;P.x+=(s.x-P.x)*k;P.z+=(s.z-P.z)*k;p.g.rotation.y=giro(p.g.rotation.y,s.r,k);if(Math.hypot(P.x-s.x,P.z-s.z)<.01&&Math.abs(giro(p.g.rotation.y,s.r,1)-p.g.rotation.y)<.02)p.cola.shift()}
 const q=t+p.fase,i=p.i,ac=p.en?.t==='accion'?POR[p.en.id]:null,duerme=ac?.id==='zzz';let m={b1:-.06,b2:-.06,hx:0};
 if(anda){const w=(p.fc=(p.fc??0)+dt*(p.apuro?8.4:6)),c=Math.sin(w),k=p.apuro?.62:.48;
  m={l:-c*k-.05,l2:c*k-.05,r:Math.max(0,Math.cos(w))*.85+.1,r2:Math.max(0,-Math.cos(w))*.85+.1,h1:c*k*.75,h2:-c*k*.75,e1:-.3,e2:-.3,w:p.apuro?.08:.04,y:-.03+Math.abs(Math.cos(w))*.03};
  if(i===2){m.l2=c*.2-.05;m.r2=.05;m.y=c>0?.01:-.07*-c;m.balanceo=c*.085;m.h2=-c*.12}}
 if(p.en?.t==='mesa'){const e=Math.sin(t*17)*.03;m={y:-.4,l:-1.5,l2:-1.5,r:1.45,r2:1.45,h1:-.62+e,h2:-.62-e,e1:-.95,e2:-.95,z1:-.08,z2:-.08,w:.12,hx:.12+Math.sin(q*1.3)*.04,hy:Math.sin(q*.6)*.2};
  if(i===2){m.h2=-.75;m.e2=-1.25+Math.sin(q*1.1)*.1;m.hx=.3;m.w=.2}if(i===0&&Math.sin(q*.55)>.75){m.h2=-.95;m.e2=-2;m.z2=-.2;m.hx=-.08}if(i===3&&Math.sin(q*.6)>.5){m.h1=-1;m.e1=-1.9;m.z1=.1}
  if(estado[i].falla)Object.assign(m,{h1:-1.7,h2:-1.7,e1:-2,e2:-2,z1:.15,z2:.15,w:.3,hx:.35,hy:Math.sin(t*5)*.2})}
 else if(duerme)m={y:-.4,l:-1.5,l2:-1.5,r:1.45,r2:1.45,w:.78+Math.sin(q*1.5)*.012,hx:.35,hy:.55,h1:-1.75,h2:-1.75,e1:-.55,e2:-.55,z1:-.2,z2:-.2};
 else if(ac)m=ac.m(t,q,p.en.k);
 else if(!anda)m.hy=Math.sin(q)*.3;
 if(m.b1!=null&&m.h1==null)[m.h1,m.e1]=brazo(m.b1);if(m.b2!=null&&m.h2==null)[m.h2,m.e2]=brazo(m.b2);
 if(p.papel.visible){m.h1=m.h2=-.5;m.e1=m.e2=-1.05;m.z1=m.z2=-.05}
 lleva(p,ac?.cosa??(p.en?.t==='mesa'&&i===2?'lupa':null));
 if((m.y??0)<-.3&&m.y>-.5)m.y=(.98+m.y)/TAM-.98;
 const k=1-Math.exp(-11*dt),v=p.v;for(const n in CERO){const b=m[n]??CERO[n];v[n]=v[n]==null?b:v[n]+(b-v[n])*k}v.ba=(v.ba??0)+((m.balanceo??0)-(v.ba??0))*k;
 p.b.position.y=v.y;p.b.rotation.set(v.rx,0,v.ba);p.t.rotation.set(v.w,v.gy,0,'YXZ');p.pL.rotation.set(v.l,-v.cr,0,'YXZ');p.pR.rotation.set(v.l2,v.cr,0,'YXZ');p.rL.rotation.x=v.r;p.rR.rotation.x=v.r2;
 p.bL.rotation.set(v.h1,0,-v.z1);p.bR.rotation.set(v.h2,0,v.z2);p.cL.rotation.x=v.e1;p.cR.rotation.x=v.e2;p.mano.rotation.x=-(v.h2+v.e2+v.w);p.h.rotation.set(v.hx,v.hy,0);
 const cierra=duerme||ac?.ojos?.1:(q%4.3<.12?.1:1);p.ojos.forEach(o=>o.scale.y=cierra);
 p.zz.forEach((s,n)=>{const f=(q*.26+n/3)%1;s.visible=duerme;s.position.set(P.x+.3+f*.4+Math.sin(f*6)*.05,1.5+f*1.1,P.z+.3);s.scale.setScalar(.2+f*.24);s.material.opacity=Math.min(1,f*5)*Math.min(1,(1-f)*3)});
 if(p.pucho){p.pucho.visible=!duerme&&!['pucho','pizza','bong','mate','cafe'].includes(ac?.id);p.brasa.scale.setScalar(1+.3*Math.sin(t*3))}
 const fuma=ac?.humo?'olla':ac?.boca?'boca':p.pucho?.visible?'pucho':null,ch=fuma==='pucho';
 p.humo.forEach((s,n)=>{const f=(q*.38+n/5)%1;s.visible=!!fuma;if(!fuma)return;if(f<(s.f??1)||!s.o){fuma==='olla'?w3.set(...ac.humo):ch?p.brasa.getWorldPosition(w3):p.h.localToWorld(w3.set(0,.07,.22));s.o=w3.clone()}s.f=f;s.position.copy(s.o);s.position.y+=f*.85;s.position.x+=Math.sin(f*6+n)*.06;s.scale.setScalar((ch?.04:.12)+f*(ch?.16:.42));s.material.opacity=(1-f)*(ch?.6:.85)})}
function sueltas(t,dt){
 const pp=GENTE.filter(p=>p.en?.id==='pingpong').length===2;pelotita.visible=pp;if(pp){const f=(t*5/PI)%2,u=f<1?f:2-f;pelotita.position.set(-4.4+u*3,.93+Math.abs(Math.cos(u*PI*1.5-PI*.25))*.28,3.2+Math.sin(t*1.3)*.35)}
 const j=GENTE.find(p=>p.en?.id==='jueguito');if(j){const r=j.g.rotation.y;pelota.position.set(j.g.position.x+Math.sin(r)*.42+Math.cos(r)*.11,.45+Math.abs(Math.cos(t*2.5+PI/4))*.6,j.g.position.z+Math.cos(r)*.42-Math.sin(r)*.11);pelota.rotation.x+=dt*5}else pelota.position.set(8.2,.115,6.9);
 gato.scale.y=1+Math.sin(t*1.8)*.02;gato.cola.rotation.y=Math.sin(t*1.1)*.5;
 monedas.forEach(m=>{if(!m.visible)return;m.v.y-=9.8*dt;m.position.addScaledVector(m.v,dt);m.rotation.x+=dt*9;m.rotation.z+=dt*5;if(m.position.y<.012){m.position.y=.012;m.v.set(0,0,0);m.rotation.set(0,0,0)}if((m.vida-=dt)<0)m.visible=false})}

/* ---------- Pantallas de la pared ---------- */
function video(x,X,Y,W,H,t,n){const P=['#22365f','#5b2333','#24594f','#6b4a1f','#3b2b5e'];x.save();x.beginPath();x.roundRect(X,Y,W,H,8);x.clip();x.fillStyle=P[n%5];x.fillRect(X,Y,W,H);x.fillStyle='#efd9a2';x.fillRect(X+W*.18,Y+H*.09,W*.64,H*.045);x.fillRect(X+W*.28,Y+H*.16,W*.44,H*.03);x.translate(X+W/2,Y+H*.5);x.scale(Math.max(.08,Math.abs(Math.cos(t*1.6))),1);x.fillStyle='#d9a93f';x.beginPath();x.arc(0,0,W*.3,0,7);x.fill();x.strokeStyle='#fbe7ab';x.lineWidth=W*.035;x.beginPath();x.arc(0,0,W*.24,0,7);x.stroke();x.restore();x.fillStyle='#fff';x.fillRect(X+W*.2,Y+H*.82,W*.6*(.6+.4*Math.abs(Math.sin(t*2))),H*.03)}
const DIBUJA=[
 (x,w,h,t)=>{x.fillStyle='#f4f0e6';x.fillRect(0,0,w,h);x.fillStyle='#1b1a19';x.fillRect(60,42,210,16);const n=Math.floor(t*7)%150;for(let i=0;i<9;i++){const l=Math.max(0,Math.min(1,(n-i*14)/14))*(430-(i*53%150));x.fillStyle=i%4===3?'#c9952f':'#8b867c';x.fillRect(60,92+i*27,l,8)}if(Math.floor(t*2)%2){x.fillStyle='#1b1a19';x.fillRect(60+Math.max(0,((n%14)/14)*(430-(Math.min(8,n/14|0)*53%150))),86+Math.min(8,n/14|0)*27,3,20)}},
 (x,w,h,t)=>{const n=Math.floor(t/3);video(x,250,16,120,205,t,n);x.fillStyle='#262b33';x.fillRect(16,16,218,205);x.fillRect(386,16,238,205);for(let i=0;i<9;i++){x.fillStyle=['#b5583f','#d9a93f','#4f7f79'][i%3];x.fillRect(28+(i%3)*68,28+(i/3|0)*64,58,52)}for(let i=0;i<34;i++){const a=20+60*Math.abs(Math.sin(i*1.7+t*5)*Math.sin(i*.4));x.fillStyle='#cfc8ba';x.fillRect(398+i*6.6,118-a/2,4,a)}const L=['#b5583f','#d9a93f','#4f7f79'];for(let f=0;f<3;f++){let a=16,i=f;while(a<610){const l=50+(i*37%70);x.fillStyle=L[f];x.fillRect(a,236+f*38,Math.min(l,624-a)-5,30);a+=l;i++}}x.fillStyle='#fff';x.fillRect(16+(t*60%608),230,4,118)},
 (x,w,h,t)=>{const n=Math.floor(t/3),N=n%5;video(x,40,18,186,324,t,n);for(let i=0;i<5;i++){const y=34+i*62;x.fillStyle='#262b33';x.beginPath();x.roundRect(262,y,350,48,10);x.fill();x.fillStyle='#8b8f98';x.fillRect(326,y+20,170+(i*47%90),9);x.lineWidth=8;x.lineCap='round';x.beginPath();if(i<N){x.strokeStyle='#9cc58e';x.moveTo(280,y+25);x.lineTo(290,y+35);x.lineTo(308,y+13)}else{x.strokeStyle='#59606b';x.arc(294,y+24,11,0,7)}x.stroke()}},
 (x,w,h,t)=>{const d=(t*22)%74;for(let i=0;i<7;i++){const n=i+Math.floor(t*22/74),m=n%2,y=-40+i*74-d,l=170+(n*61%140);x.fillStyle=m?'#e0b45a':'#2f3540';x.beginPath();x.roundRect(m?w-40-l:86,y,l,54,18);x.fill();x.fillStyle=m?'#4a3a10':'#8b93a1';x.fillRect((m?w-40-l:86)+18,y+18,l-60,7);x.fillRect((m?w-40-l:86)+18,y+33,l-90,7);if(!m){x.fillStyle=['#b5583f','#4f7f79','#8a7aa8'][n%3];x.beginPath();x.arc(52,y+27,20,0,7);x.fill()}}}];
function pantallas(t){PANT.forEach((S,n)=>{const p=GENTE[n],on=p.en?.t==='mesa'||p.en?.id==='mesa',{x,w,h}=S;if(!on&&S.off)return;S.off=!on;x.fillStyle='#141414';x.fillRect(0,0,w,h);if(on)DIBUJA[n](x,w,h,t);else{x.fillStyle='#3a3223';x.font='600 64px Cinzel,Georgia,serif';x.textAlign='center';x.fillText('NP',w/2,h/2+22)}S.t.needsUpdate=true})}

/* ---------- Qué está pasando: en vivo o repetición ---------- */
let modo='ahora',tr=0,minuto=minMdq(Date.now()),estado=GENTE.map(()=>({})),vivo=null,vivoAl=0,forzado={};
let TURNOS,DURA,propia=false; const PAUSA=11;
function arma(l){let t=3;TURNOS=l.map(u=>{const r={...u,t0:t,t1:t+u.s};t+=u.s+PAUSA;return r});DURA=t}
arma(NOCHE);
const txt=(s,n)=>String(s??'').slice(0,n);
function historia(h){ // últimas 24 horas contadas por los propios agentes
 const l=(h??[]).filter(u=>u.b&&Date.now()-new Date(u.a)<864e5&&GENTE.some(p=>p.id===u.q)).map(u=>{const a=minMdq(new Date(u.a)),b=Math.max(a+1,minMdq(new Date(u.b))),ps=(u.pasos??[]).map(p=>[txt(p[1],14),txt(p[2],60),+new Date(p[0])/6e4-180]);
  return{q:GENTE.findIndex(p=>p.id===u.q),a,b,s:Math.min(22,Math.max(10,8+ps.length*1.6)),pasos:ps,para:u.para==='salida'?'salida':u.para?GENTE.findIndex(p=>p.id===u.para):null}}).sort((x,y)=>x.a-y.a);
 if(l.length>=2){arma(l);propia=true;if(modo==='noche')tr=Math.min(tr,DURA-1);pintaPista()}}
async function lee(){
 if(!location.hostname.endsWith('github.io'))return;
 for(const[u,h]of[[`https://api.github.com/repos/${REPO}/contents/estado.json?ref=estado`,{Accept:'application/vnd.github.raw+json'}],[`https://raw.githubusercontent.com/${REPO}/estado/estado.json`,{}]])
  try{const r=await fetch(u,{headers:h,cache:'no-store'});if(!r.ok)continue;vivo=await r.json();vivoAl=Date.now();historia(vivo.historia);return}catch{}}
const ahora=()=>GENTE.map((p,i)=>{
 const v=vivo?.agentes?.[p.id];
 if(v){const viejo=Date.now()-new Date(v.al)>p.tope*6e4;
  // un turno puede durar segundos: se lo muestra trabajando al menos 4 minutos, así se llega a ver
  const c=!v.on&&(vivo.historia??[]).findLast(u=>u.q===p.id);if(c&&Date.now()-new Date(c.a)<24e4)return{on:true,w:txt(c.pasos?.[0]?.[1],24)||'Trabajando',f:txt(c.pasos?.[0]?.[2],60)||p.tarea,falla:false};return{on:!!v.on&&!viejo,w:txt(v.palabra,24)||'Trabajando',f:txt(v.detalle,60)||p.tarea,falla:!!v.falla&&!viejo,para:v.para}}
 const u=AGENDA.find(u=>u.q===i&&((minuto-u.a)%1440+1440)%1440<u.d);return u?{on:true,w:u.w,f:p.tarea}:{on:false}});
let repId=null,rep=[];
function libres(turno){if(repId!==turno){repId=turno;rep=reparte(turno,((minuto%1440)+1440)%1440,GENTE.length)}return rep}
function calcula(salto){
 let e,turno;
 if(modo==='noche'){e=GENTE.map(()=>({on:false}));let prev={t:0,m:TURNOS[0].a-4};minuto=null;
  for(const u of TURNOS){if(tr<u.t0){minuto=prev.m+(u.a-prev.m)*Math.max(0,(tr-prev.t)/(u.t0-prev.t));break}
   if(tr<u.t1){const f=(tr-u.t0)/u.s;minuto=u.a+(u.b-u.a)*f;const ps=u.pasos,pa=ps[0]?.length>2?(ps.findLast(x=>x[2]<=minuto)??ps[0]):ps[Math.min(ps.length-1,Math.floor(f*ps.length))];e[u.q]={on:true,w:pa?.[0]||'Trabajando',f:pa?.[1]||''};break}prev={t:u.t1,m:u.b}}
  minuto??=prev.m+8*Math.min(1,(tr-prev.t)/PAUSA);turno=700+Math.floor(tr/30)}
 else{minuto=window.__min??minMdq(Date.now());e=ahora();turno=Math.floor(Date.now()/50000)}
 estado=e;const r=libres(turno);
 GENTE.forEach((p,i)=>{
  let d;if(e[i].on||e[i].falla)d={t:'mesa'};else{let a=r[i];if(a.con!=null&&e[a.con].on)a={id:'celu',k:0};d={t:'accion',...a}} if(forzado[i])d=forzado[i];
  p.quiere=d;if(salto){coloca(p,d);p.pila.visible=false;return}
  if(clave(p.d)===clave(d)||(p.cola.length&&!(d.t==='mesa'&&p.d.t!=='mesa'&&!p.papel.visible)))return;
  let para=null;if(p.d.t==='mesa'){if(modo==='noche'){const u=TURNOS.findLast(u=>u.q===i&&tr>=u.t1);if(u&&tr-u.t1<3)para=u.para}else if(e[i].para)para=e[i].para==='salida'?'salida':GENTE.findIndex(g=>g.id===e[i].para);if(para===-1)para=null}
  manda(p,d,para)})}
const salta=()=>calcula(true);

/* ---------- Cámara ---------- */
const K=new MapControls(C,R.domElement);Object.assign(K,{enableDamping:true,dampingFactor:.09,zoomToCursor:true,zoomSpeed:1.1,minDistance:3.5,minPolarAngle:.2,maxPolarAngle:1.28,minAzimuthAngle:-.8,maxAzimuthAngle:.8});
let foco=-1,vuelo=null,entero=50,nCuadro=0;const POL=.84;
const dirDe=(pol,az=0)=>new T.Vector3(Math.sin(pol)*Math.sin(az),Math.cos(pol),Math.sin(pol)*Math.cos(az));
const vertical=()=>innerWidth<innerHeight&&innerWidth<=700;let tocado=false,cerca=true,activo=-1;
const sigueTurno=()=>{const i=estado.findIndex(e=>e.on||e.falla);if(i===activo)return;activo=i;if(vertical()&&cerca&&!tocado&&foco<0)general()}; // en el celular la vista va sola a quien trabaja

function encuadre(){ // distancia para que entre toda la planta
 const w=innerWidth,h=innerHeight,arriba=70/h*2,mov=vertical(),pie=mov?165:0,abajo=(pie+(modo==='noche'?(h<500?66:96):h<500?8:24))/h*2,lx=mov&&cerca?5.9:11.9,d=dirDe(POL),v=new T.Vector3(),tg=new T.Vector3(0,0,0);let a=8,b=260;
 for(let n=0;n<26;n++){const m=(a+b)/2;let y0=9,y1=-9,x1=0;for(let r=0;r<4;r++){y0=9;y1=-9;x1=0;C.position.copy(tg).addScaledVector(d,m);C.lookAt(tg);C.updateMatrixWorld();for(const[x,y,z]of[[lx,-.3,7.9],[lx,0,-7],[lx,3.6,-7.1]]){v.set(x,y,z).project(C);x1=Math.max(x1,Math.abs(v.x));y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}tg.z-=((y0+y1)/2-(abajo-arriba)/2)*m*.22}
  if(x1>.955||y1-y0>2-arriba-abajo)a=m;else b=m}
 if(mov&&cerca){const i=estado.findIndex(e=>e.on||e.falla);tg.x=i<0?0:Math.max(-5.6,Math.min(5.6,GENTE[i].dx))}
 return[tg.clone(),b]}
function general(ya){foco=-1;const p=C.position.clone(),[tg,d]=encuadre();entero=d;E.fog.near=Math.max(78,d+28);E.fog.far=E.fog.near+252;K.maxDistance=d*(vertical()&&cerca?4.5:2.7);C.position.copy(p);vuelo={tg,d,pol:POL,az:0};if(ya){K.target.copy(tg);C.position.copy(tg).addScaledVector(dirDe(POL),d);vuelo=null}}
function seguir(i){if(foco===i)return general();foco=i;vuelo={tg:new T.Vector3(),d:Math.min(11,entero*.4),pol:1.0,az:.25}}
const suelta=()=>{vuelo=null;foco=-1;tocado=true};
function vuela(dt){if(foco>=0){const p=GENTE[foco].g.position;vuelo??={tg:new T.Vector3(),seg:1};vuelo.tg.set(p.x,.95,p.z)}
 if(vuelo){const k=1-Math.exp(-(vuelo.lento?1.5:4.5)*dt),s=new T.Spherical().setFromVector3(C.position.clone().sub(K.target));K.target.lerp(vuelo.tg,k);if(vuelo.d){s.radius+=(vuelo.d-s.radius)*k;s.phi+=(vuelo.pol-s.phi)*k;s.theta+=(vuelo.az-s.theta)*k}C.position.copy(K.target).add(new T.Vector3().setFromSpherical(s));if(foco<0&&K.target.distanceTo(vuelo.tg)<.01&&Math.abs(s.radius-vuelo.d)<.02)vuelo=null}
 K.update(dt);const t=K.target,x=Math.min(12,Math.max(-12,t.x)),z=Math.min(8,Math.max(-7,t.z));if(x!==t.x||z!==t.z){C.position.x+=x-t.x;C.position.z+=z-t.z;t.x=x;t.z=z}}
K.addEventListener('start',suelta);R.domElement.addEventListener('wheel',suelta,{passive:true});
const lupa=f=>{foco=-1;const s=new T.Spherical().setFromVector3(C.position.clone().sub(K.target));vuelo={tg:K.target.clone(),d:Math.min(K.maxDistance,Math.max(K.minDistance,(vuelo?.d||s.radius)*f)),pol:s.phi,az:s.theta}};
$('mas').onclick=()=>lupa(.65);$('menos').onclick=()=>lupa(1.5);$('todo').onclick=()=>{if(vertical()&&foco<0)cerca=!cerca;tocado=false;general()};
const rayo=new T.Raycaster();R.domElement.addEventListener('dblclick',e=>{rayo.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),C);const p=rayo.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-.6),new T.Vector3());if(p){foco=-1;const s=new T.Spherical().setFromVector3(C.position.clone().sub(K.target));vuelo={tg:p,d:Math.max(5,s.radius*.45),pol:Math.min(1.05,s.phi+.1),az:s.theta}}});

/* ---------- Controles ---------- */
function pintaPista(){$('pista').innerHTML=TURNOS.map(u=>`<u style="left:${u.t0/DURA*100}%;width:${u.s/DURA*100}%"></u>`).join('')+'<em id="aguja"></em>';$('deque').textContent=propia?'Últimas 24 horas, tal como las avisó cada uno':'Noche del 30 al 31 de diciembre. Horas reales, pasos ilustrativos'}
pintaPista();
const ponModo=m=>{modo=m;repId=null;document.body.classList.toggle('rep',m==='noche');$('modo').textContent=m==='noche'?'Volver al vivo':'Ver repetición';salta();if(foco<0)general()};
$('modo').onclick=()=>{tr=0;tocado=false;foco=-1;ponModo(modo==='noche'?'ahora':'noche')};
const arrastra=e=>{const r=$('pista').getBoundingClientRect();tr=Math.min(.999,Math.max(0,(e.clientX-r.left)/r.width))*DURA;salta()};
$('pista').onpointerdown=e=>{$('pista').setPointerCapture(e.pointerId);arrastra(e)};$('pista').onpointermove=e=>{if(e.buttons)arrastra(e)};

/* ---------- Reflejo del piso ---------- */
const brillo=new Reflector(new T.PlaneGeometry(23,14.6),{textureWidth:1024,textureHeight:640,multisample:0,clipBias:.003,shader:{name:'Brillo',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},fuerza:{value:.3}},
 vertexShader:'uniform mat4 textureMatrix;varying vec4 vU;varying vec3 vP;void main(){vU=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform float fuerza;varying vec4 vU;varying vec3 vP;void main(){vec2 u=vU.xy/vU.w;vec3 c=vec3(0.);float s=0.;for(int i=-3;i<=3;i++)for(int j=-2;j<=2;j++){float k=exp(-float(i*i+j*j)*.16);c+=min(texture2D(tDiffuse,u+vec2(float(j)*.0011,float(i)*.0026)).rgb,vec3(2.))*k;s+=k;}vec3 v=normalize(cameraPosition-vP);float f=mix(.35,1.,pow(1.-max(v.y,0.),2.));gl_FragColor=vec4(c/s,fuerza*f);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}});
brillo.material.transparent=true;brillo.material.depthWrite=false;brillo.rotation.x=-PI/2;brillo.position.set(0,.006,.3);E.add(brillo);
{const f=brillo.onBeforeRender;let ya=-1;brillo.onBeforeRender=(...a)=>{if(ya===nCuadro)return;ya=nCuadro;f.apply(brillo,a)}}
/* ---------- Imagen final: sombras de contacto si la compu da ---------- */
let comp=null,lento=0,cuadros=0;
if(matchMedia('(pointer: fine)').matches&&innerWidth>900){comp=new EffectComposer(R,new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(E,C));const g=new GTAOPass(E,C,1,1);g.updateGtaoMaterial({radius:.55,distanceExponent:1.4,thickness:1,scale:1.1,samples:12});g.blendIntensity=.85;comp.addPass(g);comp.addPass(new OutputPass())}
function tam(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix();comp?.setPixelRatio(R.getPixelRatio());comp?.setSize(w,h)}
addEventListener('resize',()=>{tam();if(foco<0)general()});
function mide(dt){if(++cuadros<20||cuadros>400||!dt)return;lento=lento*.95+dt*.05;if(cuadros%60===0&&lento>.034){if(comp)comp=null;else if(brillo.visible)brillo.visible=false;else if(R.getPixelRatio()>1){R.setPixelRatio(1);tam()}cuadros=20;lento=0}}

/* ---------- Luz según la hora ---------- */
const c3=(f,c)=>({f:new T.Color(f),c:new T.Color(c)}),DIA=c3('#cfdfe8','#d3e8f5'),TAR=c3('#d99f7c','#f2b48a'),NOC=c3('#0f1626','#1a2036');
const luzDe=m=>{m=((m%1440)+1440)%1440;const s=(a,b)=>Math.min(1,Math.max(0,(m-a)/(b-a)));return Math.min(s(330,420),1-s(1170,1260))};
const cA=new T.Color(),frio=new T.Color('#8f9ccc'),cal=new T.Color('#fff4e2'),dor=new T.Color('#ffc58f'),cL=new T.Color();
const tibio=new T.Color('#ffd9a6');
function luces(dt,t){const d=luzDe(minuto),k=d<.5?d*2:(d-.5)*2,a=d<.5?NOC:TAR,b=d<.5?TAR:DIA,s=1-Math.exp(-4*dt);
 E.background.copy(cA.lerpColors(a.f,b.f,k));E.fog.color.copy(cA);entorno(d,t);brillo.material.uniforms.fuerza.value=.34-d*.12;cL.lerpColors(d<.5?frio:dor,d<.5?dor:cal,k);sol.color.copy(cL);sol.intensity=.35+d*1.75;hemi.color.lerpColors(tibio,cal,d);hemi.intensity=.3+d*.42;E.environmentIntensity=.2+d*.36;
 document.body.classList.toggle('oscuro',d<.35);
 GENTE.forEach(p=>{const q=p.d.t==='mesa'?9*(1-d*.8):0;p.luz.intensity+=(q-p.luz.intensity)*s});
 const hay=GENTE.some(p=>p.g.position.z>-2);focos.forEach(([m,l])=>{const q=(1-d)*(hay?1:.45);l.intensity+=(q*13-l.intensity)*s;m.material.emissiveIntensity+=(q*1.6-m.material.emissiveIntensity)*s});
 const f=GENTE.find((p,i)=>estado[i].falla);if(f)alarma.position.set(f.dx,2.6,-3.5);alarma.intensity=f?14+12*Math.sin(t*5):0}

/* ---------- Bucle ---------- */
const v3=new T.Vector3();let ult=0,tp=-9,seg=-9;
function carteles(){const w=innerWidth,h=innerHeight,l=GENTE.map(p=>{p.h.getWorldPosition(v3);v3.y+=.5;v3.project(C);const W=p.tag.offsetWidth,H=p.tag.offsetHeight;return{p,x:(v3.x+1)/2*w,y:(1-v3.y)/2*h,W,H,f:v3.z<1}}).sort((a,b)=>b.y-a.y);
 l.forEach((a,i)=>{for(let n=0;n<i;n++){const b=l[n];if(Math.abs(a.x-b.x)<(a.W+b.W)/2+4&&a.y>b.y-b.H-3&&a.y-a.H<b.y)a.y=b.y-b.H-4}const fuera=a.x<-20||a.x>w+20;a.p.tag.style.visibility=fuera?'hidden':'';if(!fuera)a.x=Math.max(a.W/2+6,Math.min(w-a.W/2-6,a.x));a.p.tag.style.transform=`translate(${(a.x-a.W/2).toFixed(1)}px,${(a.y-a.H).toFixed(1)}px)`})}
function cuadro(ms){const t=ms/1000,r=t-ult,dt=Math.min(.05,Math.max(0,r));ult=t;if(r<.5)mide(r);paso(t,dt);requestAnimationFrame(cuadro)}
function paso(t,dt){
 if(modo==='noche'){tr+=dt;if(tr>=DURA){tr=0;salta()}$('aguja').style.left=tr/DURA*100+'%'}
 calcula();sigueTurno();GENTE.forEach(p=>mueve(p,dt,t));sueltas(t,dt);luces(dt,t);if(t-tp>.1){tp=t;pantallas(t)}
 vuela(dt);document.body.classList.toggle('lejos',vertical()&&C.position.distanceTo(K.target)>(cerca?entero*1.6:entero*.75));nCuadro++;if(!window.__ciego)comp?comp.render(dt):R.render(E,C);
 if(t-seg>.2){seg=t;$('hora').textContent=hhmm(minuto);$('vivo').textContent=modo==='noche'?'Repetición':vivo?'En vivo':'Según horario';document.body.classList.toggle('envivo',!!vivo&&modo!=='noche');
  GENTE.forEach((p,i)=>{const e=estado[i],camina=!p.en,ac=p.en?.t==='accion'?POR[p.en.id]:null,mal=!!e.falla;
   p.tagT.textContent=mal?'Falló: '+(e.f||e.w||'algo'):camina?(p.papel.visible?'Entregando el trabajo':p.d.t==='mesa'?'Yendo a trabajar':'Dando una vuelta'):ac?ac.f:e.on?(e.f||e.w):'Terminando';
   p.tag.className='tag'+(mal?' mal':e.on||p.papel.visible?' on':'')+(foco===i?' foco':'');p.filaT.textContent=p.tagT.textContent;p.fila.className=p.tag.className.slice(4)})}
 carteles()}
tam();general(true);ponModo('ahora');general(true);if(!quieto){const f=vuelo,[tg,d]=[K.target.clone(),entero];C.position.copy(tg).addScaledVector(dirDe(1.02,-.42),d*2.5);vuelo={tg,d,pol:POL,az:0,lento:1}}
import('./mirando.js').then(m=>m.mirando($('mirando'),$('cuantos'))).catch(()=>{});
lee();setInterval(()=>{if(!document.hidden)lee()},75000);
// si se subió una versión nueva, la página se actualiza sola
async function nueva(){if(!location.hostname.endsWith('github.io')||document.hidden)return;try{const v=(await(await fetch('./?'+Date.now(),{cache:'no-store'})).text()).match(/name="version" content="(\w+)"/)?.[1],yo=document.querySelector('meta[name=version]')?.content;if(v&&v!==yo&&sessionStorage.v!==v){sessionStorage.v=v;location.reload()}}catch{}}
nueva();setInterval(nueva,180000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;nueva();if(Date.now()-vivoAl>75000)lee()});
const abre=()=>{$('espera').remove();if(quieto){for(let i=0;i<40;i++)paso(i*.05,.05);setInterval(()=>{salta();for(let i=0;i<20;i++)paso(ult+=.05,.05)},5000)}else requestAnimationFrame(cuadro)};
Promise.race([document.fonts?.ready,new Promise(r=>setTimeout(r,2500))]).then(abre);
// Para probar desde la consola: __of.accion(0,'baile'), __of.libre(0), __of.vivo({...})
window.__of={brillo,ir:s=>{tr=s;ponModo('noche')},paso,accion:(i,id,k=0)=>{forzado[i]=id==='mesa'?{t:'mesa'}:{t:'accion',id,k}},libre:i=>delete forzado[i],salta,seguir,general,hora:m=>window.__min=m,cam:(x,y,z,d,pol=1,az=0)=>{suelta();K.target.set(x,y,z);C.position.copy(K.target).addScaledVector(dirDe(pol,az),d)},vivo:v=>{vivo=v;vivoAl=Date.now();historia(v.historia)},GENTE,ACCIONES};
