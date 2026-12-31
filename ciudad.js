// El entorno: la oficina es el último piso de una torre frente al mar. Ciudad genérica a la izquierda, costa a la derecha.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {E,PI,lienzo,ruido} from './base.js';
export const SUELO=-44;
let semilla=20261231;const r=()=>(semilla=semilla*16807%2147483647)/2147483647;
const C=new T.Group();E.add(C);
// línea de costa: x de la orilla para cada z
export const costa=z=>31-(z<-10?Math.min(1,(-10-z)/210)**1.3*78:0)+Math.sin(z*.045)*3+Math.sin(z*.017+1)*5;
// ventanas: color de día y luces de noche
const W=lienzo(256,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let j=0;j<16;j++)for(let i=0;i<8;i++){x.fillStyle=`hsl(205 ${8+r()*8}% ${52+r()*18}%)`;x.fillRect(i*32+6,j*32+7,20,17);x.fillStyle='#00000018';x.fillRect(i*32+3,j*32+25,26,3)}});
const N=lienzo(256,512,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(let j=0;j<16;j++)for(let i=0;i<8;i++)if(r()<.42){x.fillStyle=['#ffd08a','#ffe3b5','#ffc070','#dfe9ff'][r()*4|0];x.globalAlpha=.45+r()*.55;x.fillRect(i*32+6,j*32+7,20,17)}});
for(const t of[W.t,N.t])t.wrapS=t.wrapT=T.RepeatWrapping;
const torre=[],muros=[],techos=[],c=new T.Color();
function tiñe(g,col){c.set(col);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)c.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g}
function edificio(x,z,w,d,h,col,y=SUELO){
 const lado=(an,al,ry,px,pz)=>{const g=new T.PlaneGeometry(an,al);const u=g.attributes.uv,o=Math.floor(r()*8)/8,q=Math.floor(r()*16)/16,ku=Math.max(1,Math.round(an/.62))/8,kv=Math.max(1,Math.round(al/.62))/16;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*ku+o,u.getY(i)*kv+q);g.rotateY(ry);g.translate(px,y+al/2,pz);muros.push(tiñe(g,col))};
 lado(w,h,0,x,z+d/2);lado(d,h,PI/2,x+w/2,z);lado(d,h,-PI/2,x-w/2,z);
 const caja=(a,b,e,X,Y,Z,k)=>{const g=new T.BoxGeometry(a,b,e);g.translate(X,Y+b/2,Z);techos.push(tiñe(g.toNonIndexed(),k))};
 const gris=['#b7b1a6','#a7a29a','#c4b9a8','#9f9890','#b08d78'][r()*5|0];caja(w,.12,d,x,y+h-.1,z,gris);
 if(w>1.6){for(const s of[-1,1]){caja(w+.08,.3,.1,x,y+h,z+s*d/2,'#d8d2c6');caja(.1,.3,d,x+s*w/2,y+h,z,'#d8d2c6')}caja(w*.3,.8,d*.28,x+(r()-.5)*w*.4,y+h,z+(r()-.5)*d*.4,'#cfc8bb');for(let i=0;i<3;i++)caja(.35,.25,.3,x+(r()-.5)*w*.7,y+h,z+(r()-.5)*d*.7,'#e6e3dc');if(r()<.4){const g=new T.CylinderGeometry(.35,.35,.7,14).toNonIndexed();g.translate(x+(r()-.5)*w*.5,y+h+.4,z+(r()-.5)*d*.5);techos.push(tiñe(g,'#8d8a84'))}}}
const COL=['#e6dfd2','#d9cfbf','#efe9df','#cbbfae','#d5c3ad','#c9cdd0','#e2d3bf','#bfae9c'];
// manzanas de 13 x 13 con calles de 3
const MZ=16,calles=[];
for(let i=-9;i<=5;i++)for(let j=-14;j<=4;j++){const X=i*MZ-2,Z=j*MZ+2,orilla=Math.min(costa(Z-7),costa(Z+7));if(X+6.5>orilla-13)continue;
 if(i===0&&j===0)continue; // nuestra torre
 const lejos=Math.hypot(X,Z),frente=orilla-13-(X+6.5)<MZ,plaza=r()<.06&&lejos>20;if(plaza){for(let n=0;n<16;n++){const g=new T.IcosahedronGeometry(.8+r()*.5,1);g.translate(X+(r()-.5)*11,SUELO+1,Z+(r()-.5)*11);techos.push(tiñe(g.index?g.toNonIndexed():g,['#5d7a4f','#6d8a5a','#4f6b45'][n%3]))}continue}
 for(let a=0;a<2;a++)for(let b=0;b<2;b++){const w=4.4+r()*1.7,d=4.4+r()*1.7,cerca=Math.abs(X)<20&&Z>-4,alto=r(),h=(frente?12+alto*20:alto<.18?16+r()*14:3+alto*11)*(cerca?.72:1);edificio(X-3.25+a*6.5,Z-3.25+b*6.5,w,d,Math.min(h,33),COL[r()*COL.length|0])}}
// la torre propia: vidrio oscuro
{const V=(luz)=>lienzo(512,512,(x,w,h)=>{x.fillStyle=luz?'#000':'#2a3036';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<16;i++){if(luz){if(r()<.2){x.fillStyle='#ffd9a0';x.globalAlpha=.35+r()*.5;x.fillRect(i*32+2,j*64+10,28,46);x.globalAlpha=1}}else{x.fillStyle=`hsl(208 ${14+r()*8}% ${20+r()*7}%)`;x.fillRect(i*32+1.5,j*64+8,29,50)}}if(!luz){x.fillStyle='#14161a';for(let j=0;j<8;j++)x.fillRect(0,j*64,w,7)}});const a=V(0),b=V(1);const H=-SUELO-.55;
 const cara=(an,ry,x,z)=>{const t=a.t.clone(),e=b.t.clone();for(const q of[t,e]){q.wrapS=q.wrapT=T.RepeatWrapping;q.repeat.set(an/11.6,H/11.6);q.needsUpdate=true}const m=new T.Mesh(new T.PlaneGeometry(an,H),new T.MeshStandardMaterial({map:t,emissiveMap:e,emissive:'#fff',emissiveIntensity:0,roughness:.12,metalness:.35,envMapIntensity:.9}));m.position.set(x,SUELO+H/2,z);m.rotation.y=ry;C.add(m);torre.push(m.material)};
 cara(23.3,0,0,7.75);cara(14.9,PI/2,11.65,.3);cara(14.9,-PI/2,-11.65,.3)}
export const matMuros=new T.MeshStandardMaterial({map:W.t,vertexColors:true,roughness:.75,emissiveMap:N.t,emissive:'#ffffff',emissiveIntensity:0,envMapIntensity:.5});
const mm=(l,m)=>{const g=mergeGeometries(l.map(g=>{g=g.index?g.toNonIndexed():g;if(m!==matMuros)g.deleteAttribute('uv');return g}));const o=new T.Mesh(g,m);C.add(o);return o};
mm(muros,matMuros);mm(techos,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.4}));
// suelo: calles y veredas
{const L=lienzo(256,256,(x,w)=>{x.fillStyle='#6f6e6e';x.fillRect(0,0,w,w);x.fillStyle='#bdb6aa';const m=w*1.3/16;x.fillRect(m,m,w-2*m,w-2*m);x.fillStyle='#a39c90';x.fillRect(m+8,m+8,w-2*m-16,w-2*m-16);x.fillStyle='#e9e4d8';for(let i=0;i<8;i++){x.fillRect(i*32+8,0,14,1.6);x.fillRect(0,i*32+8,1.6,14)}});L.t.wrapS=L.t.wrapT=T.RepeatWrapping;
 const g=new T.BufferGeometry(),p=[],u=[],id=[];let n=0;for(let z=-260;z<=110;z+=6){const o=costa(z)-9;p.push(-330,SUELO,z,o,SUELO,z);for(const x of[-330,o])u.push((x+10)/MZ,-(z-10)/MZ);if(z>-260)id.push(n-2,n,n-1,n-1,n,n+1);n+=2}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(id);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({map:L.t,roughness:.95,envMapIntensity:.4,side:T.DoubleSide}));C.add(m)}
const cinta=(a,b,y,mat,paso=3)=>{const g=new T.BufferGeometry(),p=[],id=[],u=[];let n=0;for(let z=-260;z<=110;z+=paso){const o=costa(z);p.push(o+a,y,z,o+b,y,z);u.push(0,z/8,1,z/8);if(z>-260)id.push(n-2,n,n-1,n-1,n,n+1);n+=2}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(id);g.computeVertexNormals();const m=new T.Mesh(g,mat);C.add(m);return m};
const liso=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.95,side:T.DoubleSide,envMapIntensity:.4,...o});
cinta(-14,-9.6,SUELO+.05,liso('#66666a'));cinta(-11.9,-11.7,SUELO+.08,liso('#e9e4d8'));cinta(-9.6,-8,SUELO+.12,liso('#cfc6b6'));cinta(-8,1.5,SUELO+.02,liso('#e2cda3'));cinta(-1,1.5,SUELO+.04,liso('#c4ac80',{roughness:.4}));
// sombrillas y escolleras
let sombrillas;
{const g=new T.ConeGeometry(.27,.2,8),m=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.8}),520),o=new T.Object3D();for(let i=0;i<520;i++){const z=-150+r()*240;o.position.set(costa(z)-7+r()*4.6,SUELO+.42,z);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(['#f4efe4','#e3b23a','#c4452f','#3d7ea6','#f4efe4'][r()*5|0]))}C.add(m);sombrillas=m;
 const p=new T.IcosahedronGeometry(.8,0),q=new T.InstancedMesh(p,liso('#77716a'),150);let k=0;for(const z of[-92,-46,-6,32])for(let i=0;i<36&&k<150;i++){o.position.set(costa(z)-2+i*.62,SUELO+.1,z+(r()-.5)*1.7+i*.06);o.rotation.set(r()*3,r()*3,0);o.scale.setScalar(.7+r()*.6);o.updateMatrix();q.setMatrixAt(k++,o.matrix)}q.count=k;C.add(q)}
// mar
const olas=ruido(256,(x,y)=>{const f=(a,b,p)=>Math.sin((x*a+y*b)/256*2*PI+p);return .5+.12*(f(3,5,0)+f(-4,7,1)+f(8,-3,2)+f(11,9,3)*.7+f(-13,12,4)*.6+f(19,-7,5)*.4)});
export const mar=(()=>{const g=new T.PlaneGeometry(420,420);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*17,u.getY(i)*23);const m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#2f6f8a',roughness:.3,metalness:.05,bumpMap:olas,bumpScale:1.6,envMapIntensity:.8}));m.rotation.x=-PI/2;m.position.set(170,SUELO-.12,-70);C.add(m);return m})();
const espT=lienzo(64,256,(x,w,h)=>{for(let j=0;j<256;j++){const a=.5+.5*Math.sin(j/256*PI*6)*Math.sin(j/256*PI*14+1);for(let i=0;i<64;i++){const v=Math.exp(-(((i-20-a*14)/7)**2))+.5*Math.exp(-(((i-46+a*8)/4)**2));if(v>.05){x.fillStyle=`rgba(255,255,255,${Math.min(.95,v)*(.6+.4*r())})`;x.fillRect(i,j,1,1)}}}});espT.t.wrapT=T.RepeatWrapping;
const espumas=[[-.6,2.6],[2.4,6],[6.5,10.5]].map(([a,b],i)=>cinta(a,b,SUELO+.07+i*.01,new T.MeshBasicMaterial({map:espT.t,transparent:true,depthWrite:false,side:T.DoubleSide,color:'#fff'})));
// autos y faroles
const NA=46,autos=new T.InstancedMesh(new T.BoxGeometry(.5,.36,1.05),new T.MeshStandardMaterial({roughness:.4}),NA),au=[];for(let i=0;i<NA;i++){au.push({t:i%3,k:i%3?(Math.floor(r()*12)-8):0,s:r()<.5?1:-1,p:r()*300,v:3+r()*2.5});autos.setColorAt(i,c.set(['#f3f1ec','#1f2022','#9aa0a6','#8c2f25','#2f4a63','#d9d4ca'][r()*6|0]))}C.add(autos);
const luzA=new T.InstancedMesh(new T.PlaneGeometry(1.5,3.4).rotateX(-PI/2).translate(0,0,1.9),new T.MeshBasicMaterial({map:lienzo(32,64,(x,w,h)=>{const g=x.createRadialGradient(16,8,1,16,16,34);g.addColorStop(0,'#ffeab8cc');g.addColorStop(1,'#ffeab800');x.fillStyle=g;x.fillRect(0,0,w,h)}).t,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),NA);C.add(luzA);
const far=new T.InstancedMesh(new T.PlaneGeometry(4.6,4.6).rotateX(-PI/2),new T.MeshBasicMaterial({map:lienzo(64,64,x=>{const g=x.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'#ffd28aff');g.addColorStop(.12,'#ffc36b88');g.addColorStop(1,'#ffb65a00');x.fillStyle=g;x.fillRect(0,0,64,64)}).t,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),420);{const o=new T.Object3D();let k=0;for(let z=-230;z<100&&k<110;z+=3.6){o.position.set(costa(z)-9.2,SUELO+.3,z);o.updateMatrix();far.setMatrixAt(k++,o.matrix)}for(let i=-9;i<=4;i++)for(let j=-13;j<=4&&k<420;j++)for(const d of[0,8]){const X=i*MZ+6,Z=j*MZ+10+d;if(X<costa(Z)-15&&k<420){o.position.set(X,SUELO+.3,Z);o.updateMatrix();far.setMatrixAt(k++,o.matrix)}}far.count=k;C.add(far)}
E.fog=new T.Fog('#cfdde6',78,330);
const o=new T.Object3D(),M=(a,b)=>new T.Color().lerpColors(a,b,0);
const mD=new T.Color('#4d8797'),mT=new T.Color('#5b6f86'),mN=new T.Color('#0a1626');
export function entorno(d,t){ // d: 1 día, 0 noche
 const noche=1-Math.min(1,d*1.6);matMuros.emissiveIntensity=noche*1.1;matMuros.color.setScalar(1-noche*.55);torre.forEach(m=>m.emissiveIntensity=noche*.9);mar.material.color.lerpColors(d<.5?mN:mT,d<.5?mT:mD,d<.5?d*2:d*2-1);sombrillas.visible=d>.45;mar.material.bumpScale=.35+1.25*d;mar.material.roughness=.42-.12*d;mar.material.bumpMap.offset.set(t*.006,t*.011);
 espumas.forEach((e,i)=>{e.position.x=Math.sin(t*.5+i*2)*(.5+i*.25)-i*.1;e.material.map.offset.y=0;e.material.opacity=(.72-i*.2)*(.65+.35*Math.sin(t*.5+i*2+1));e.material.color.setScalar(.25+.75*d)});
 far.visible=luzA.visible=noche>.02;far.material.opacity=noche;luzA.material.opacity=noche;
 for(let i=0;i<NA;i++){const a=au[i];let p=((a.p+t*a.v)%300)*a.s+(a.s>0?-215:85);if(a.t===1){const Z=a.k*MZ+10+a.s*.65,X=p*.55-20;const fuera=X>costa(Z)-14.5;o.position.set(X,SUELO+(fuera?-9:.24),Z);o.rotation.set(0,a.s*PI/2,0)}else if(a.t===2){const X=(a.k%7)*MZ+6-a.s*.65;const fuera=X>costa(p)-14.5;o.position.set(X,SUELO+(fuera?-9:.24),p);o.rotation.set(0,a.s>0?0:PI,0)}else{o.position.set(costa(p)-11.8-a.s*1.1,SUELO+.3,p);o.rotation.set(0,Math.atan2((costa(p+1)-costa(p))*a.s,a.s),0)}o.updateMatrix();autos.setMatrixAt(i,o.matrix);luzA.setMatrixAt(i,o.matrix)}
 autos.instanceMatrix.needsUpdate=luzA.instanceMatrix.needsUpdate=true}
