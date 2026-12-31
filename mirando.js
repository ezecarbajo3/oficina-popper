// Cuánta gente está mirando la oficina. Los visitantes se avisan entre ellos por un servidor público y gratis (EMQX, MQTT).
// Viaja solo un número al azar por visita: nada de la persona. Si el servidor falla, el contador no aparece.
const PRUEBA=new URLSearchParams(location.search).get('mqtt'),LOCAL=['localhost','127.0.0.1'].includes(location.hostname);
const SERV=LOCAL?(PRUEBA?PRUEBA.split(','):[]):location.hostname.endsWith('github.io')?['wss://broker.emqx.io:8084/mqtt']:[],TEMA='popper-oficina-9k2x7/mirando';
const LATE=20000,VENCE=50000,yo=[...crypto.getRandomValues(new Uint8Array(6))].map(b=>b.toString(16).padStart(2,'0')).join('');
const vistos=new Map(),cod=new TextEncoder(),dec=new TextDecoder();
const largo=n=>{const r=[];do{let b=n%128;n=n>>7;if(n)b|=128;r.push(b)}while(n);return r},cad=s=>{const b=cod.encode(s);return[b.length>>8,b.length&255,...b]};
const paq=(t,c)=>new Uint8Array([t,...largo(c.length),...c]),pub=s=>paq(0x30,[...cad(TEMA),...cod.encode(s)]);
export function mirando(caja,num){
 const con=[];
 const pinta=()=>{const ya=Date.now();for(const[k,v]of vistos)if(ya-v>VENCE)vistos.delete(k);const hay=con.some(c=>c.listo);caja.hidden=!hay;if(hay){const n=vistos.size+1;num.textContent=n;const t=n===1?'Una persona mirando la oficina':n+' personas mirando la oficina';caja.title=t;caja.setAttribute('aria-label',t)}};
 const manda=s=>con.forEach(c=>{if(c.listo&&c.ws.readyState===1)c.ws.send(pub(s+yo))});
 let resp=0;
 function llega(s){const m=/^([+?-])([0-9a-f]{12})$/.exec(s);if(!m)return;if(m[2]===yo){if(m[1]==='-')manda('+');return}if(m[1]==='-')vistos.delete(m[2]);else if(vistos.has(m[2])||vistos.size<500)vistos.set(m[2],Date.now());
  if(m[1]==='?'&&!resp)resp=setTimeout(()=>{resp=0;manda('+')},200+Math.random()*800);pinta()}
 function lee(c,b){let i=0;while(i<b.length){const t=b[i]>>4;let n=0,k=1,j=i+1;do{if(j>=b.length)return i;n+=(b[j]&127)*k;k*=128}while(b[j++]&128);if(j+n>b.length)return i;const q=b.subarray(j,j+n);
   if(t===2){if(q[1]!==0)c.ws.close();else c.ws.send(paq(0x82,[0,1,...cad(TEMA),0]))}
   else if(t===9){if(q[2]===128)c.ws.close();else{c.listo=true;c.falla=0;c.ws.send(pub('?'+yo));pinta()}}
   else if(t===3)llega(dec.decode(q.subarray(2+(q[0]<<8|q[1]))));i=j+n}return i}
 function abre(c){if(document.hidden||c.ws)return;let ws;try{ws=new WebSocket(c.u,'mqtt')}catch{return}
  c.ws=ws;ws.binaryType='arraybuffer';let resto=new Uint8Array();const tope=setTimeout(()=>{if(!c.listo)ws.close()},10000);
  ws.onopen=()=>ws.send(paq(0x10,[...cad('MQTT'),4,6,0,60,...cad('np'+yo),...cad(TEMA),...cad('-'+yo)]));
  ws.onmessage=e=>{const n=new Uint8Array(e.data),b=new Uint8Array(resto.length+n.length);b.set(resto);b.set(n,resto.length);resto=b.slice(lee(c,b))};
  ws.onclose=()=>{clearTimeout(tope);if(c.ws!==ws)return;c.ws=null;c.listo=false;pinta();c.falla=(c.falla||0)+1;clearTimeout(c.otra);c.otra=setTimeout(()=>abre(c),Math.min(300000,4000*2**c.falla))}}
 const cierra=()=>{manda('-');con.forEach(c=>{const w=c.ws;c.ws=null;c.listo=false;clearTimeout(c.otra);if(w)w.readyState===1?(w.send(new Uint8Array([0xe0,0])),w.close()):w.close()});vistos.clear();pinta()};
 SERV.forEach(u=>con.push({u}));con.forEach(abre);
 setInterval(()=>{if(!document.hidden){manda('+');pinta()}},LATE);
 document.addEventListener('visibilitychange',()=>document.hidden?cierra():con.forEach(abre));addEventListener('pagehide',cierra);addEventListener('pageshow',()=>con.forEach(abre))}
