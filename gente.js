// Quién trabaja en la oficina. Para sumar a alguien: agregarlo acá y dibujarlo en ASPECTO (personajes.js).
export const REPO='ezecarbajo3/oficina-popper';
export const GENTE=[
 {id:'chicha',nombre:'Chicha',rol:'guionista',tarea:'Escribiendo los guiones',tope:120,color:'#c9952f'},
 {id:'piky',nombre:'Piky',rol:'editor',tarea:'Editando los videos',tope:300,color:'#5c8f8a'},
 {id:'rengo',nombre:'Rengo',rol:'calidad',tarea:'Revisando los videos',tope:180,color:'#a8624a'},
 {id:'negro',nombre:'Negro',rol:'cm',tarea:'Contestando comentarios',tope:90,color:'#7d6b9e'},];

// Horario diario (hora de Mar del Plata, en minutos desde las 0:00). Solo se usa si alguien todavía no avisó en vivo.
export const AGENDA=[{q:0,a:1217,d:5,w:'Escribiendo'},{q:1,a:1331,d:47,w:'Editando'},{q:2,a:101,d:10,w:'Revisando'},{q:1,a:191,d:22,w:'Corrigiendo'},{q:2,a:341,d:7,w:'Publicando'},{q:3,a:583,d:4,w:'Leyendo comentarios'},{q:3,a:763,d:4,w:'Leyendo comentarios'},{q:3,a:1243,d:4,w:'Leyendo comentarios'}];

// Noche de muestra: del 30 al 31/12/2026. Inicio y fin reales; pasos ilustrativos. Se usa hasta que haya historia propia.
const n5=(w,t)=>[1,2,3,4,5].map(n=>[w,t.replace('#',n)]);
export const NOCHE=[
 {q:0,a:1264,b:1268,s:15,pasos:[['Pensando','Mirando cómo anduvieron los videos'],['Pensando','Eligiendo los temas'],...n5('Escribiendo','Escribiendo el guion # de 5')],para:1},
 {q:1,a:1331,b:1378,s:20,pasos:[['Leyendo','Leyendo los guiones'],['Grabando','Grabando la voz'],['Dibujando','Dibujando las escenas'],...n5('Editando','Armando el video # de 5')],para:2},
 {q:2,a:1541,b:1551,s:15,pasos:[...n5('Revisando','Mirando el video # de 5'),['Anotando','Anotando 10 pedidos de cambio']],para:1},
 {q:1,a:1631,b:1653,s:14,pasos:[['Leyendo','Leyendo los pedidos'],...n5('Corrigiendo','Corrigiendo el video # de 5')],para:2},
 {q:2,a:1781,b:1787,s:14,pasos:[['Revisando','Mirando los cinco otra vez'],['Aprobando','Dando el visto bueno'],['Publicando','Programando en Instagram'],['Publicando','Programando en TikTok'],['Publicando','Programando en Facebook']],para:'salida'}];
