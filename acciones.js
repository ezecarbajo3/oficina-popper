// Lo que hacen cuando están libres. Cada una: frase de la viñeta, lugares [x, z, hacia dónde mira] y movimiento.
// Movimiento: b1/b2 brazos (izq/der), z1/z2 apertura, hx/hy cabeza, y altura, l/l2 piernas, rx inclinación, gy giro.
const PI=Math.PI, s=Math.sin, D=PI/2;
// Brazos: un solo ángulo reparte hombro y codo solo; h1/h2 y e1/e2 los fijan a mano. r/r2 son las rodillas.
const SENT={y:-.4,l:-1.5,l2:-1.5,r:1.5,r2:1.5};
const SILLON=[[1.52,2.85,0],[2.6,2.85,0],[3.68,2.85,0]], acS=[2.6,3.7], IND=[5.35,3.55,-.75];
export const ACCIONES=[
 {id:'zzz',f:'Durmiendo'},
 {id:'pingpong',f:'Jugando al ping-pong',n:2,cosa:'paleta',l:[[-6.6,3.2,D],[-2.6,3.2,-D]],m:(t,q,k)=>({b2:-1.1+s(t*5+k*PI)*.45,b1:-.7,z2:.3+s(t*5+k*PI)*.2,gy:s(t*5+k*PI)*.25,w:.12,l:-.25,l2:-.05,r:.35,r2:.3,y:-.04})},
 {id:'mate',f:'Tomando unos mates',cosa:'mate',l:SILLON,ac:acS,m:(t,q)=>{const c=s(q*.9)>.1;return{...SENT,b2:c?-1.95:-1.05,z2:c?-.3:0,b1:-.75,hx:c?0:.05,hy:s(q*.4)*.4}}},
 {id:'cocina',f:'Cocinando un guiso',cosa:'cuchara',humo:[-11.98,1.2,3.68],l:[[-11.95,2.75,0]],m:t=>({b2:-1.25,z2:s(t*4)*.12,b1:-.5,hx:.3,gy:s(t*4)*.05})},
 {id:'cafe',f:'Haciéndose un café',cosa:'taza',l:[[-10.35,2.75,0]],m:(t,q)=>{const c=s(q)>.2;return{b2:c?-1.98:-1.2,z2:c?-.32:0,b1:-.2}}},
 {id:'chamuyo',f:'Hablando de minas',n:2,l:[[5.6,-.5,D],[6.75,-.5,-D]],m:(t,q,k)=>{const h=s(t*.7)>0===!k;return{b1:h?-1+s(t*6)*.25:-.1,b2:h?-1.1+s(t*5+1)*.3:-.1,z1:h?.25:.1,z2:h?.25:.1,hx:h?s(t*5)*.05:s(t*3)*.1}}},
 {id:'bong',f:'Fumándose un bong',cosa:'bong',boca:1,l:[IND],ac:[4.6,4.3],m:(t,q)=>{const c=s(q*.7)>.3;return{...SENT,b2:c?-1.7:-1.1,b1:c?-1.6:-1,z1:-.25,z2:-.15,hx:c?.2:-.2}}},
 {id:'pucho',f:'Fumándose un pucho',cosa:'pucho',boca:1,l:[[11.75,-.7,-.2]],m:(t,q)=>{const c=s(q*.8)>.4;return{b2:c?-2:-.35,z2:c?-.32:.12,b1:-.1,hx:c?0:-.12}}},
 {id:'play',f:'Jugando a la consola',cosa:'joystick',l:SILLON,ac:acS,m:(t,q)=>({...SENT,b1:-1.15+s(t*9)*.03,b2:-1.15+s(t*8)*.03,z1:-.15,z2:-.15,hx:.25,gy:s(q*1.5)*.08,w:.08})},
 {id:'truco',f:'Jugando al truco',n:2,cosa:'cartas',l:[[-11.92,6.45,D],[-9.48,6.45,-D]],m:(t,q,k)=>({...SENT,b2:-1.35,b1:s(t*.9+k*PI)>.7?-1.5:-1.05,hx:.12,hy:s(q*.7)*.2})},
 {id:'baile',f:'Tirando unos pasos',l:[[-1.25,5.9,.25]],m:t=>{const c=s(t*5);return{y:-.05-Math.abs(c)*.05,l:-.25+c*.3,l2:-.25-c*.3,r:.5-c*.3,r2:.5+c*.3,b1:-1.6+c*.5,b2:-1.6-c*.5,z1:.35,z2:.35,gy:s(t*1.3)*.6,hx:s(t*10)*.05}}},
 {id:'jueguito',f:'Haciendo jueguitos',pelota:1,l:[[6.1,5.9,.1]],m:t=>{const k=Math.max(0,s(t*5));return{l2:-k*.75,r2:k*.35+.1,l:-.05,r:.12,b1:-.3,b2:-.3,z1:.45,z2:.45,hx:.35}}},
 {id:'pesas',f:'Metiéndole a los fierros',cosa:'pesa',l:[[-4.6,6.3,.15]],m:t=>{const c=.5+.5*s(t*2.6);return{h2:-.12,e2:-.25-c*2,b1:-.1,z2:.1}}},
 {id:'flexiones',f:'Haciendo flexiones',l:[[-6.1,6.3,D]],m:t=>{const c=.5+.5*s(t*3);return{rx:PI/2-.36+c*.2,y:.02,h1:-1.35+c*1.1,h2:-1.35+c*1.1,e1:-.1-c*1.5,e2:-.1-c*1.5,z1:.15,z2:.15,hx:-.35}}},
 {id:'medita',f:'Meditando un rato',l:[[-5.2,6.35,.1]],ojos:1,m:t=>({y:-.83+s(t*1.2)*.005,l:-1.42,l2:-1.42,r:2.25,r2:2.25,cr:.85,b1:-.8,b2:-.8,z1:.25,z2:.25})},
 {id:'guitarra',f:'Tocando la guitarra',cosa:'guitarra',l:[[-.9,2.65,.15]],ac:[-1,3.4],m:(t,q)=>({...SENT,y:-.45,h2:-.35,e2:-1.35+s(t*9)*.07,z2:-.05,h1:-.75,e1:-1.2,z1:.3,hy:-s(q)*.25,hx:.12+s(t*4.5)*.05})},
 {id:'leer',f:'Leyendo un catálogo de monedas',cosa:'libro',l:[...SILLON,IND],ac:acS,m:(t,q)=>({...SENT,b1:-1.22,b2:-1.22,z1:-.1,z2:-.1,hx:.32,hy:s(q*.8)*.12})},
 {id:'celu',f:'Mirando el celular',cosa:'celular',l:[[-8.4,-.5,.1],[3.2,-.6,-.1],[9.6,1.2,-.1]],m:(t,q)=>({b2:-1.35,z2:-.2,b1:-.1,hx:.36,gy:s(q*.5)*.1})},
 {id:'barrer',f:'Pasando la escoba',cosa:'escoba',l:[[-3,-.5,.2]],m:t=>({b2:-.8+s(t*3)*.2,b1:-1+s(t*3)*.2,z1:-.35,gy:s(t*3)*.25,hx:.25,w:.08})},
 {id:'regar',f:'Regando las plantas',cosa:'regadera',l:[[-12.35,-.5,-D],[9.2,6.6,D]],m:t=>({b2:-1.1+s(t*1.5)*.06,b1:-.1,hx:.2})},
 {id:'pizza',f:'Comiéndose una pizza',cosa:'pizza',l:[[-8.7,3.8,.3]],m:(t,q)=>{const c=s(q*1.4)>0;return{b2:c?-1.98:-1.2,z2:c?-.32:-.1,b1:-.1,hx:c?s(t*12)*.02:.1}}},
 {id:'gato',f:'Haciéndole mimos al gato',l:[[4.05,6.35,D]],m:t=>({y:-.56,l:-2,l2:-2,r:2.4,r2:2.4,h2:-1.05,e2:-.2+s(t*4)*.12,b1:-.9,w:.32,hx:.1})},
 {id:'monedas',f:'Mirando la vitrina de monedas',cosa:'lupa',l:[[8.4,4.05,0]],m:(t,q)=>({b2:-1.4,z2:-.1+s(q*.6)*.2,b1:-.1,hx:.3,w:.22,hy:s(q*.6)*.3})}];
export const POR=Object.fromEntries(ACCIONES.map(a=>[a.id,a]));
// Reparto por turnos: todos los que miran la página ven lo mismo.
const azar=n=>{n=Math.imul(n^n>>>15,n|1);n^=n+Math.imul(n^n>>>7,n|61);return((n^n>>>14)>>>0)/4294967296};
export function reparte(turno,minuto,gente){ // -> [{id,k}]
 const h=minuto/60%24, sueno=h<8?.8:h<9?.4:h>=23?.4:.05, r=Array(gente).fill(null), usados=new Set(); let c=turno*97+13; const rnd=()=>azar(c++*2654435761|0);
 const orden=[...r.keys()].map(i=>[rnd(),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 for(const i of orden){if(r[i])continue;if(rnd()<sueno){r[i]={id:'zzz',k:0};continue}
  for(let v=0;v<30&&!r[i];v++){const a=ACCIONES[1+Math.floor(rnd()*(ACCIONES.length-1))], lib=a.l.map((_,k)=>k).filter(k=>!usados.has(a.l[k]+''));
   if(a.n===2){const o=orden.find(j=>j!==i&&!r[j]);if(o==null||lib.length<2||[...usados].some(u=>u===a.id))continue;r[i]={id:a.id,k:0,con:o};r[o]={id:a.id,k:1,con:i};lib.forEach(k=>usados.add(a.l[k]+''))}
   else if(lib.length&&!(usados.has(a.id)&&a.l.length<3)){r[i]={id:a.id,k:lib[0]};usados.add(a.l[lib[0]]+'')} usados.add(a.id)}
  r[i]??={id:'zzz',k:0}}
 return r}
