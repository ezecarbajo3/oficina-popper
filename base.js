// Herramientas de dibujo. Lo que no se mueve se une en pocas mallas para que ande fluido.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const PI=Math.PI, E=new T.Scene();
// ruido repetible: f(x,y) -> 0..1, para relieves
export const ruido=(n,f)=>{const k=document.createElement('canvas');k.width=k.height=n;const x=k.getContext('2d'),d=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=Math.max(0,Math.min(255,f(i,j)*255)),q=(j*n+i)*4;d.data[q]=d.data[q+1]=d.data[q+2]=v;d.data[q+3]=255}x.putImageData(d,0,0);const t=new T.CanvasTexture(k);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
export const MATE={roughness:.88,metalness:0}, SATEN={roughness:.42,metalness:0}, METAL={roughness:.28,metalness:1}, TELA={roughness:1,metalness:0};
// materiales con textura para lo que no se mueve
const trama=ruido(64,(x,y)=>.5+.25*Math.sin(x/64*PI*32)*((y>>2)%2?1:-1)+.25*Math.sin(y/64*PI*32)*((x>>2)%2?1:-1)), grano=ruido(128,()=>.4+Math.random()*.3);
const veta=ruido(256,(x,y)=>{const u=x/256*2*PI,v=y/256*2*PI;return .93+.03*Math.sin(v*11+Math.sin(u)*.7+Math.sin(u*2+1)*.3)+.025*Math.sin(v*37+Math.sin(u)*1.5)});veta.colorSpace=T.SRGBColorSpace;
const marm=ruido(256,(x,y)=>{const u=x/256*2*PI,v=y/256*2*PI,a=Math.abs(Math.sin(u+v*2+1.3*Math.sin(v*2)+.8*Math.sin(u*3+v)));return .72+(a<.05?.28*(1-a/.05):0)+.05*Math.sin(u*2-v)});marm.colorSpace=T.SRGBColorSpace;
export const PANO={roughness:.95,metalness:0,bumpMap:trama,bumpScale:1.2,uv:3}, CUERO={roughness:.42,metalness:0,bumpMap:grano,bumpScale:.8,uv:2}, MADERA={roughness:.46,metalness:0,map:veta,uv:.7}, MARMOL={roughness:.1,metalness:0,map:marm,uv:.45}, YESO={roughness:.9,metalness:0,bumpMap:grano,bumpScale:.25,uv:1}, LACA={roughness:.16,metalness:0};
let DX=0,DZ=0;export const corre=(x=0,z=0)=>{DX=x;DZ=z}; // corre un sector entero de la planta
const pilas=new Map(), col=new T.Color();
export function pon(g,c,x=0,y=0,z=0,ry=0,rx=0,rz=0,m=MATE){x+=DX;z+=DZ;
  if(g.index)g=g.toNonIndexed(); for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(1,1,1)));
  if(m.uv){const p=g.attributes.position,q=g.attributes.normal,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const X=Math.abs(q.getX(i)),Y=Math.abs(q.getY(i)),Z=Math.abs(q.getZ(i));u[i*2]=(X>Y&&X>Z?p.getZ(i):p.getX(i))*m.uv;u[i*2+1]=(Y>=X&&Y>=Z?p.getZ(i):p.getY(i))*m.uv}g.setAttribute('uv',new T.BufferAttribute(u,2))}
  col.set(c);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)col.toArray(a,i*3);
  g.setAttribute('color',new T.BufferAttribute(a,3));g.clearGroups();if(!pilas.has(m))pilas.set(m,[]);pilas.get(m).push(g)}
export const rb=(w,h,d,r=.02)=>new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01));
export const caja=(w,h,d,c,x,y,z,r=.02,m=MATE,ry=0)=>pon(rb(w,h,d,r),c,x,y+h/2,z,ry,0,0,m); // y = apoyo
export const cil=(r1,r2,h,c,x,y,z,m=MATE,s=36)=>pon(new T.CylinderGeometry(r1,r2,h,s),c,x,y+h/2,z,0,0,0,m);
export const lienzo=(w,h,f)=>{const k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d');f?.(x,w,h);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return{x,t,w,h}};
export const placa=(w,h,tex,x,y,z,ry=0,rx=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,toneMapped:false}));m.position.set(x+DX,y,z+DZ);m.rotation.set(rx,ry,0,'YXZ');E.add(m);return m};
export function cierra(){for(const[{uv,...m},l]of pilas){const o=new T.Mesh(mergeGeometries(l),new T.MeshStandardMaterial({vertexColors:true,...m}));o.castShadow=o.receiveShadow=true;E.add(o)}}
const mats={};export const mat=(c,m=MATE)=>mats[c+m.roughness+m.metalness]??=new T.MeshStandardMaterial({color:c,...m});
export const cuerpo=(padre,g,c,x=0,y=0,z=0,m=MATE)=>{const o=new T.Mesh(g,mat(c,m));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;padre.add(o);return o};
export const esf=(r,sx=1,sy=1,sz=1,a=24)=>{const g=new T.SphereGeometry(r,a,a*.75|0);g.scale(sx,sy,sz);return g};
export const tubo=(r1,r2,h,s=20)=>new T.CylinderGeometry(r1,r2,h,s);
export const G=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
// caminos: grilla con obstáculos
const P=.3,NX=94,NZ=50,OX=-13.95,OZ=-7,tapa=new Uint8Array(NX*NZ);
export const obst=(x,z,w,d,m=.3)=>{x+=DX;z+=DZ;for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++)if(Math.abs(OX+i*P-x)<w/2+m&&Math.abs(OZ+j*P-z)<d/2+m)tapa[j*NX+i]=1};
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
