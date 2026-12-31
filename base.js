// Herramientas de dibujo. Lo que no se mueve se une en pocas mallas para que ande fluido.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const PI=Math.PI, E=new T.Scene();
export const MATE={roughness:.88,metalness:0}, SATEN={roughness:.42,metalness:0}, METAL={roughness:.28,metalness:1}, TELA={roughness:1,metalness:0};
const pilas=new Map(), col=new T.Color();
export function pon(g,c,x=0,y=0,z=0,ry=0,rx=0,rz=0,m=MATE){
  if(g.index)g=g.toNonIndexed(); for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(1,1,1)));
  col.set(c);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)col.toArray(a,i*3);
  g.setAttribute('color',new T.BufferAttribute(a,3));g.clearGroups();if(!pilas.has(m))pilas.set(m,[]);pilas.get(m).push(g)}
export const rb=(w,h,d,r=.02)=>new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01));
export const caja=(w,h,d,c,x,y,z,r=.02,m=MATE,ry=0)=>pon(rb(w,h,d,r),c,x,y+h/2,z,ry,0,0,m); // y = apoyo
export const cil=(r1,r2,h,c,x,y,z,m=MATE,s=36)=>pon(new T.CylinderGeometry(r1,r2,h,s),c,x,y+h/2,z,0,0,0,m);
export const lienzo=(w,h,f)=>{const k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d');f?.(x,w,h);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return{x,t,w,h}};
export const placa=(w,h,tex,x,y,z,ry=0,rx=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,toneMapped:false}));m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');E.add(m);return m};
export function cierra(){for(const[m,l]of pilas){const o=new T.Mesh(mergeGeometries(l),new T.MeshStandardMaterial({vertexColors:true,...m}));o.castShadow=o.receiveShadow=true;E.add(o)}}
const mats={};export const mat=(c,m=MATE)=>mats[c+m.roughness+m.metalness]??=new T.MeshStandardMaterial({color:c,...m});
export const cuerpo=(padre,g,c,x=0,y=0,z=0,m=MATE)=>{const o=new T.Mesh(g,mat(c,m));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;padre.add(o);return o};
export const esf=(r,sx=1,sy=1,sz=1,a=24)=>{const g=new T.SphereGeometry(r,a,a*.75|0);g.scale(sx,sy,sz);return g};
export const tubo=(r1,r2,h,s=20)=>new T.CylinderGeometry(r1,r2,h,s);
export const G=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
// caminos: grilla con obstáculos
const P=.3,NX=94,NZ=50,OX=-13.95,OZ=-7,tapa=new Uint8Array(NX*NZ);
export const obst=(x,z,w,d,m=.3)=>{for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++)if(Math.abs(OX+i*P-x)<w/2+m&&Math.abs(OZ+j*P-z)<d/2+m)tapa[j*NX+i]=1};
const libre=(x,z)=>{const i=Math.round((x-OX)/P),j=Math.round((z-OZ)/P);return i>=0&&j>=0&&i<NX&&j<NZ&&!tapa[j*NX+i]};
function celda(x,z){let b=0,m=1e9;for(let k=0;k<NX*NZ;k++)if(!tapa[k]){const d=(OX+k%NX*P-x)**2+(OZ+(k/NX|0)*P-z)**2;if(d<m){m=d;b=k}}return b}
const recto=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.12);for(let i=0;i<=n;i++)if(!libre(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true};
export function camino(ax,az,bx,bz){
  const s=celda(ax,az),f=celda(bx,bz),de=new Int32Array(NX*NZ).fill(-1),D=new Float32Array(NX*NZ).fill(1e9),pt=k=>[OX+k%NX*P,OZ+(k/NX|0)*P];
  D[f]=0;const cub=[[f]];for(let c=0;c<cub.length;c++)for(const k of cub[c]??[]){const i=k%NX,j=k/NX|0;
    for(let dx=-1;dx<2;dx++)for(let dz=-1;dz<2;dz++){const x=i+dx,z=j+dz,n=z*NX+x;if(!(dx||dz)||x<0||z<0||x>=NX||z>=NZ||tapa[n]||(dx&&dz&&(tapa[j*NX+x]||tapa[z*NX+i])))continue;const d=D[k]+(dx&&dz?1.414:1);if(d<D[n]-1e-4){D[n]=d;de[n]=k;(cub[Math.floor(d*2)]??=[]).push(n)}}}
  const r=[pt(s)];for(let k=s;de[k]>=0&&k!==f;){k=de[k];r.push(pt(k))}
  const o=[r[0]];for(let i=0;i<r.length-1;){let j=r.length-1;while(j>i+1&&!recto(r[i],r[j]))j--;o.push(r[j]);i=j}
  return o}
