// Brightboard app code. Kept out of index.html so the page can refuse any script that is not one of our own files.
{
/* ---------- shared ---------- */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const DEMO=new URLSearchParams(location.search).has("demo");
const MEM={};
const store=DEMO?{get(k,d){return k in MEM?MEM[k]:d},set(k,v){MEM[k]=v;return true}}:{get(k,d){try{const v=localStorage.getItem("dt_"+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem("dt_"+k,JSON.stringify(v));return true}catch(e){return false}}};
// Twemoji file name for an emoji (same rule Twemoji uses)
function code(e){const s=e.indexOf("‍")<0?e.replace(/️/g,""):e;return[...s].map(c=>c.codePointAt(0).toString(16)).join("-")}
/* Anything saved or restored is untrusted. Only plain base64 photos count as photos, and tile colours must be on the list. */
const isPhoto=e=>typeof e==="string"&&e.length<3e6&&/^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(e);
const TILE_COLORS=["who","do","desc","thing","social","no","misc"],okColor=c=>TILE_COLORS.includes(c)?c:"misc";
function pic(e,lazy){e=String(e||"⭐");if(/^data:/i.test(e)&&!isPhoto(e))e="⭐";if(isPhoto(e))return `<img class="pi photo" src="${esc(e)}" alt="">`;return `<img class="pi" src="icons/${code(e)}.svg" alt="" data-e="${esc(e)}"${lazy?' loading="lazy"':""}>`}
document.addEventListener("error",ev=>{const t=ev.target;if(t&&t.classList&&t.classList.contains("pi"))t.replaceWith(document.createTextNode(t.dataset.e||""))},true);
/* ---------- cleaning saved data: keep only the fields we know, with the right type and a sane size ---------- */
const Clean=(()=>{
const isObj=o=>!!o&&typeof o==="object"&&!Array.isArray(o),str=(s,n)=>(typeof s==="string"||typeof s==="number"?String(s):"").slice(0,n);
const num=(v,lo,hi,d)=>typeof v==="number"&&isFinite(v)?Math.min(hi,Math.max(lo,v)):d,one=(v,list,d)=>list.includes(v)?v:d,bool=(v,d)=>typeof v==="boolean"?v:d;
const arr=(a,n)=>Array.isArray(a)?a.slice(0,n):[];
const picture=e=>isPhoto(e)?e:(typeof e==="string"&&e.length<=40&&!/[<>"'&\\/=:]/.test(e)?e:"⭐");
const item=x=>({w:str(x.w,80),e:picture(x.e)});
const badKey=k=>k in {}; /* names every object already has, such as "constructor" */
const C={
 settings(o){o=isObj(o)?o:{};return{rate:num(o.rate,.5,1.4,.9),voice:str(o.voice,120),lang:one(o.lang,["en","es"],"en"),speakTap:bool(o.speakTap,true),size:num(o.size,80,170,104),speakDay:bool(o.speakDay,true),chime:bool(o.chime,true),core:one(o.core,[12,24],12),hold:num(o.hold,0,1500,0),gap:num(o.gap,0,2000,0),calmVoice:bool(o.calmVoice,true)}},
 tiles:a=>arr(a,1000).filter(isObj).map(x=>({...item(x),c:okColor(x.c),cat:str(x.cat,40)})).filter(x=>x.w),
 routines(o){if(!isObj(o))return null;const out={};for(const k of Object.keys(o).slice(0,200)){const v=o[k],n=k.slice(0,60);if(!n||badKey(n)||!isObj(v))continue;out[n]={icon:picture(v.icon),steps:arr(v.steps,200).filter(isObj).map(s=>({...item(s),t:str(s.t,20)}))}}return Object.keys(out).length?out:null},
 cur(v){v=str(v,60);return !v||badKey(v)?"Morning":v},ttab:v=>str(v,40)||"Feelings",tmin:v=>num(v,1,240,5),
 hidden:a=>arr(a,2000).filter(x=>typeof x==="string").map(x=>x.slice(0,120)),
 ft(o){if(!isObj(o))return{};const out={d:o.d===true};if(isObj(o.a)&&o.a.w)out.a=item(o.a);if(isObj(o.b)&&o.b.w)out.b=item(o.b);return out},
 play(o){o=isObj(o)?o:{};return{mode:one(o.mode,["spot","pat","line"],"spot"),set:one(o.set,["things","shapes","photos"],"things"),lvl:one(o.lvl,[0,1,2],0),talk:one(o.talk,[0,1,2],0),voice:bool(o.voice,true),calm:bool(o.calm,false),stars:Math.floor(num(o.stars,0,1e6,0))}},
 playlog:a=>arr(a,1000).filter(isObj).map(x=>({d:str(x.d,30),w:str(x.w,80)}))};
return C})();
const load=(k,d)=>Clean[k](store.get(k,d));
let set=load("settings",{});
const saveSet=()=>store.set("settings",set);try{document.documentElement.lang=set.lang}catch(e){}
const ES={
"I":"yo","you":"tú","want":"quiero","more":"más","help":"ayuda","stop":"para","yes":"sí","no":"no","all done":"terminé","go":"vamos","like":"me gusta","don't":"no",
"Feelings":"Sentimientos","Needs":"Necesito","Food":"Comida","Drinks":"Bebidas","Play":"Jugar","Places":"Lugares","People":"Personas","Actions":"Acciones","Clothes":"Ropa","Body":"Cuerpo","Animals":"Animales","Weather":"Clima","Talk":"Hablar","Mine":"Míos",
"happy":"feliz","sad":"triste","mad":"enojado","scared":"asustado","tired":"cansado","sick":"enfermo","excited":"emocionado","calm":"tranquilo","frustrated":"frustrado","silly":"payaso","bored":"aburrido","hurt":"lastimado","worried":"preocupado","shy":"tímido","proud":"orgulloso","confused":"confundido","surprised":"sorprendido","love":"amor","nervous":"nervioso","okay":"bien",
"bathroom":"baño","break":"descanso","quiet":"silencio","hug":"abrazo","water":"agua","hungry":"tengo hambre","too loud":"mucho ruido","hurts":"me duele","sleep":"dormir","wait":"esperar","my turn":"mi turno","leave me alone":"déjame solo","headphones":"audífonos","blanket":"cobija","medicine":"medicina","too hot":"mucho calor","too cold":"mucho frío","help me":"ayúdame","new diaper":"cambiar pañal","wash hands":"lavar manos",
"apple":"manzana","banana":"plátano","pizza":"pizza","chicken":"pollo","rice":"arroz","noodles":"fideos","sandwich":"sándwich","cereal":"cereal","cookie":"galleta","fries":"papas fritas","grapes":"uvas","snack":"botana","strawberry":"fresa","orange":"naranja","watermelon":"sandía","carrot":"zanahoria","broccoli":"brócoli","corn":"elote","egg":"huevo","pancakes":"panqueques","bread":"pan","cheese":"queso","hot dog":"hot dog","burger":"hamburguesa","taco":"taco","soup":"sopa","yogurt":"yogur","ice cream":"helado","candy":"dulce","popcorn":"palomitas",
"milk":"leche","juice":"jugo","chocolate milk":"leche con chocolate","smoothie":"licuado","cup":"vaso","ice":"hielo","hot chocolate":"chocolate caliente","straw":"popote","more please":"más, por favor",
"tablet":"tableta","phone":"teléfono","TV":"tele","blocks":"bloques","ball":"pelota","outside":"afuera","slide":"resbaladilla","swing":"columpio","music":"música","draw":"dibujar","paint":"pintar","book":"libro","cars":"carros","train":"tren","bubbles":"burbujas","game":"juego","puzzle":"rompecabezas","dolls":"muñecas","dinosaurs":"dinosaurios","bike":"bici","scooter":"patineta","trampoline":"trampolín","sand":"arena","swim":"nadar","computer":"computadora","dance":"bailar",
"home":"casa","school":"escuela","park":"parque","car":"carro","store":"tienda","bedroom":"recámara","kitchen":"cocina","grandma's":"casa de abuela","pool":"alberca","beach":"playa","doctor":"doctor","dentist":"dentista","restaurant":"restaurante","library":"biblioteca","church":"iglesia","playground":"juegos","bus":"autobús","airplane":"avión",
"mom":"mamá","dad":"papá","sister":"hermana","brother":"hermano","baby":"bebé","teacher":"maestra","friend":"amigo","grandma":"abuela","grandpa":"abuelo","aunt":"tía","uncle":"tío","cousin":"primo","bus driver":"chofer","police":"policía","me":"yo",
"eat":"comer","drink":"tomar","play":"jugar","look":"mirar","open":"abrir","close":"cerrar","get":"agarrar","give":"dar","come":"ven","sit":"sentarse","stand":"pararse","walk":"caminar","run":"correr","jump":"saltar","read":"leer","watch":"ver","listen":"escuchar","sing":"cantar","call":"llamar","wash":"lavar","clean up":"recoger","finish":"terminar","turn on":"prender","turn off":"apagar",
"shirt":"camisa","pants":"pantalones","shoes":"zapatos","socks":"calcetines","jacket":"chamarra","hat":"gorra","dress":"vestido","pajamas":"pijama","gloves":"guantes","scarf":"bufanda","boots":"botas","glasses":"lentes","backpack":"mochila","too tight":"muy apretado",
"head":"cabeza","eyes":"ojos","ears":"orejas","nose":"nariz","mouth":"boca","teeth":"dientes","hand":"mano","arm":"brazo","leg":"pierna","foot":"pie","tummy":"panza","back":"espalda","it hurts here":"me duele aquí","itchy":"comezón",
"dog":"perro","cat":"gato","fish":"pez","bird":"pájaro","horse":"caballo","cow":"vaca","pig":"cerdo","duck":"pato","bunny":"conejo","bear":"oso","lion":"león","panda":"panda","elephant":"elefante","giraffe":"jirafa","frog":"rana","turtle":"tortuga","shark":"tiburón","bug":"bicho","butterfly":"mariposa",
"sunny":"soleado","cloudy":"nublado","rain":"lluvia","storm":"tormenta","snow":"nieve","windy":"viento","rainbow":"arcoíris","hot":"calor","cold":"frío","day":"día","night":"noche","umbrella":"paraguas",
"hi":"hola","bye":"adiós","please":"por favor","thank you":"gracias","sorry":"perdón","I love you":"te quiero","my name is":"me llamo","what?":"¿qué?","where?":"¿dónde?","who?":"¿quién?","when?":"¿cuándo?","why?":"¿por qué?","how are you?":"¿cómo estás?","good job":"buen trabajo","again":"otra vez","I don't know":"no sé","look at me":"mírame","excuse me":"con permiso","good morning":"buenos días","good night":"buenas noches",
"Morning":"Mañana","After school":"Después de la escuela","Bedtime":"Hora de dormir","Weekend":"Fin de semana",
"Wake up":"Despertar","Bathroom":"Baño","Get dressed":"Vestirse","Eat breakfast":"Desayunar","Brush teeth":"Lavarse los dientes","Shoes on":"Ponerse los zapatos","Backpack":"Mochila","Go to school":"Ir a la escuela","Come home":"Llegar a casa","Wash hands":"Lavarse las manos","Snack":"Botana","Homework":"Tarea","Play time":"Hora de jugar","Dinner":"Cenar","Bath":"Bañarse","Pajamas":"Pijama","Story":"Cuento","Lights off":"Apagar la luz","Sleep":"Dormir","Breakfast":"Desayuno","Park":"Parque","Lunch":"Comida","Quiet time":"Tiempo tranquilo","Family time":"Tiempo en familia",
"it":"esto","that":"eso","put":"poner","in":"adentro","up":"arriba","good":"bueno","what":"¿qué?",
"First":"Primero","Then":"Después","Homework":"Tarea","Story":"Cuento","TV":"tele","Doctor":"doctor","Get dressed":"Vestirse",
"Breathe in":"Inhala","Breathe out":"Exhala","Let's breathe":"Vamos a respirar","Great breathing!":"¡Muy bien respirado!",
"squeeze":"apretón","space":"espacio","Calm":"Tranquilo","A little upset":"Un poco molesto","Upset":"Molesto","Very upset":"Muy molesto","Too much!":"¡Demasiado!",
"Now, ":"Ahora, ","All done! Great job!":"¡Terminaste! ¡Buen trabajo!","I want more please":"Quiero más, por favor","Time's up! All done.":"¡Se acabó el tiempo! Terminamos.","All done!":"¡Terminaste!"};
const L=w=>set.lang==="es"?(ES[w]||ES[String(w).toLowerCase()]||w):w;
let voices=[];function loadVoices(){try{const re=set.lang==="es"?/^es/i:/^en/i;voices=speechSynthesis.getVoices().filter(v=>re.test(v.lang));if(set.lang==="es")voices.sort((a,b)=>(/US|MX|419/i.test(b.lang))-(/US|MX|419/i.test(a.lang)))}catch(e){voices=[]}}
try{loadVoices();speechSynthesis.onvoiceschanged=loadVoices}catch(e){}
function speak(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=set.rate;u.lang=set.lang==="es"?"es-US":"en-US";const v=voices.find(v=>v.name===set.voice)||(set.lang==="es"?voices[0]:null);if(v){u.voice=v;u.lang=v.lang}speechSynthesis.speak(u)}catch(e){}}
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
function confetti(){if(reduced())return;const c=$("conf"),cols=["#8fd8cf","#ffe08a","#f7a8c4","#a8c8ff","#b8e6a8"];c.innerHTML=Array.from({length:60},()=>`<i style="left:${Math.random()*100}%;background:${cols[Math.random()*5|0]};animation-delay:${Math.random()*.6}s"></i>`).join("");setTimeout(()=>c.innerHTML="",3000)}
function flash(el,cls){el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
document.querySelectorAll("[data-pic]").forEach(el=>el.innerHTML=pic(el.dataset.pic));
let editing=false;
/* ---------- Brightboard Full ---------- */
const CFG=Object.assign({paywall:false,freeVersion:true,price:"$9.99",buyUrl:"",unlockHash:"",freeTiles:3},window.BB_CONFIG||{});
if(!CFG.paywall)store.set("early",true);
if(DEMO){CFG.paywall=true;CFG.freeVersion=true;CFG.earlyAccessKeepsFull=false}
const isFull=()=>DEMO?false:!CFG.paywall||store.get("full",false)===true||(CFG.earlyAccessKeepsFull!==false&&store.get("early",false)===true);
/* Keep-in-app lock: Android app pinning via the KidLock plugin; iPhone/iPad use Guided Access (Apple lets only the parent start it) */
const PLAT=(window.Capacitor&&Capacitor.getPlatform)?Capacitor.getPlatform():/Electron/.test(navigator.userAgent)?"windows":"web";
const KidLock=PLAT==="android"&&Capacitor.registerPlugin?Capacitor.registerPlugin("KidLock"):null;
async function kidLocked(){if(!KidLock)return false;try{return !!(await KidLock.status()).locked}catch(e){return false}}
function lockBlock(){
 if(PLAT==="android")return `<h3>Keep my child in Brightboard</h3><p class="note" style="margin:0 0 10px">Locks the screen to Brightboard so YouTube and other apps can't be opened. The first time, Android asks "Pin app?" and you tap <b>Got it</b> or <b>Pin</b>.</p><div class="btns"><button class="tbtn pri" id="k-lock">🔒 Lock to Brightboard</button><button class="tbtn" id="k-unlock">Unlock</button></div><p class="note">To leave without these settings: hold <b>Back</b> and <b>Recents</b> together, or swipe up and hold. For extra safety, turn on <b>Settings → Security → App pinning → Ask for PIN before unpinning</b>.</p>`;
 if(PLAT==="ios")return `<h3>Keep my child in Brightboard</h3><p class="note" style="margin:0 0 10px">Apple only lets a parent lock an app, using <b>Guided Access</b>. Set it up once:</p><ol class="note" style="margin:0 0 10px;padding-left:20px;text-align:left"><li>Open <b>Settings → Accessibility → Guided Access</b> and turn it <b>On</b>.</li><li>Tap <b>Passcode Settings</b> and set a passcode your child doesn't know.</li><li>Come back to Brightboard and <b>triple-click the side button</b> (or Home button), then tap <b>Start</b>.</li></ol><p class="note">To leave: triple-click again and enter your passcode.</p>`;
 if(PLAT==="windows")return `<h3>Keep my child in Brightboard</h3><p class="note" style="margin:0 0 10px">Windows can lock a child's account to just Brightboard, called <b>kiosk mode</b>. Set it up once (Windows 10 or 11 Pro, Education or Enterprise):</p><ol class="note" style="margin:0 0 10px;padding-left:20px;text-align:left"><li>Open <b>Settings → Accounts → Other users</b>.</li><li>Under <b>Set up a kiosk</b>, choose <b>Get started</b> and name the kiosk account.</li><li>Pick <b>Brightboard</b> as the app.</li></ol><p class="note">To leave: press <b>Ctrl + Alt + Delete</b> and sign out. On Windows Home, use a child account with Microsoft Family Safety to block other apps.</p>`;
 return `<h3>Keep my child in Brightboard</h3><p class="note">On iPhone or iPad use Guided Access, and on Android use App pinning, to keep your child in Brightboard.</p>`}
function bindLock(){const l=$("k-lock"),u=$("k-unlock");if(!l||!KidLock)return;
 const show=async()=>{const on=await kidLocked();u.hidden=!on;l.textContent=on?"✓ Locked to Brightboard":"🔒 Lock to Brightboard";l.disabled=on};show();
 l.onclick=async()=>{try{await KidLock.lock();close();toast("Locked. Hold ⚙︎ to unlock.")}catch(e){toast("Couldn't lock. Turn on App pinning in Android Settings → Security.")}setTimeout(show,800)};
 u.onclick=async()=>{try{await KidLock.unlock();toast("Unlocked")}catch(e){}setTimeout(show,500)}}
let toastT;function toast(msg){let t=$("toast");if(!t){t=document.createElement("div");t.id="toast";t.setAttribute("role","status");document.body.appendChild(t)}t.textContent=msg;t.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("on"),2600)}
/* License keys: each buyer gets their own key from Polar by email. The app activates it once per device. */
const POLAR="https://api.polar.sh/v1/customer-portal/license-keys/";
async function polar(path,body){const r=await fetch(POLAR+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});let j=null;try{j=await r.json()}catch(e){}return{ok:r.ok,status:r.status,j}}
async function tryUnlock(raw){const key=String(raw||"").trim();if(!key)return{ok:false,msg:"Enter the license key from your email."};
 if(!/^BRIGHT/i.test(key))return{ok:false,msg:"That looks like a different code. Your license key starts with BRIGHT- and is in your Polar account."};
 if(!CFG.polarOrgId)return{ok:false,msg:"Unlocking isn't set up yet."};
 try{const label=(navigator.userAgent.match(/iPhone|iPad|Android|Mac|Windows|CrOS|Linux/)||["Device"])[0];
  const r=await polar("activate",{key,organization_id:CFG.polarOrgId,label:"Brightboard on "+label});
  if(r.ok&&r.j&&r.j.id){store.set("full",true);store.set("license",{key,act:r.j.id,checked:Date.now()});return{ok:true}}
  const d=String((r.j&&(r.j.detail||r.j.error))||"").toLowerCase();
  if(r.status===403||/limit/.test(d))return{ok:false,msg:"This key is already used on the maximum number of devices. Reply to your receipt email and we'll help."};
  if(r.status===404||r.status===422)return{ok:false,msg:"That key wasn't found. Copy it exactly from your email and try again."};
  return{ok:false,msg:"Something went wrong. Please try again in a minute."}}
 catch(e){return{ok:false,msg:"Couldn't reach the server. Check your internet connection and try again."}}}
/* Re-check a stored key about once a week (catches refunds). Offline or server trouble never locks anyone out. */
async function recheck(){const L=store.get("license",null);if(!L||!CFG.polarOrgId||Date.now()-(L.checked||0)<6048e5)return;
 try{const r=await polar("validate",{key:L.key,organization_id:CFG.polarOrgId,activation_id:L.act});
  if(r.ok){L.checked=Date.now();store.set("license",L)}
  else if(r.status===404||(r.j&&/revoked|disabled/.test(String(r.j.status||r.j.detail||"").toLowerCase()))){store.set("full",false);store.set("license",null)}}catch(e){}}
function fullBlock(){if(!CFG.paywall)return"";if(isFull())return`<h3>Brightboard</h3><p class="note" style="margin:0">✓ Unlocked on this device. Thank you!</p>`;
 return`<h3>Brightboard Full · ${esc(CFG.price)} one time</h3><p class="note" style="margin:0 0 10px">Unlimited custom words, every routine, your own routines, and backup to a new phone. No subscription.</p>
 ${CFG.buyUrl?`<div class="btns"><a class="tbtn pri" style="display:flex;align-items:center;justify-content:center;text-decoration:none" href="${esc(CFG.buyUrl)}" target="_blank" rel="noopener">Unlock Full · ${esc(CFG.price)}</a></div>`:""}
 <div class="row" style="margin:10px 0 0"><label for="u-code">Already bought it? Enter your license key (<a href="https://polar.sh/brightboard/portal" target="_blank" rel="noopener" style="color:var(--accent)">find it here</a>)</label><input id="u-code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="License key"></div>
 <div class="btns"><button class="tbtn" id="u-go">Unlock</button></div><div id="u-msg"></div>`}
function bindFull(){const g=$("u-go");if(!g)return;g.onclick=async()=>{g.disabled=true;g.textContent="Checking…";const r=await tryUnlock($("u-code").value);g.disabled=false;g.textContent="Unlock";if(r.ok){renderAll();openSettings();toast("Brightboard Full unlocked");confetti()}else $("u-msg").innerHTML=`<p class="note" style="color:#c62828">${esc(r.msg)}</p>`}}
function openUpgrade(why){card.innerHTML=`<h2>${esc(why)}</h2>${fullBlock()}<div class="btns" style="margin-top:14px"><button class="tbtn" id="up-x">Not now</button></div>`;sheet.classList.add("on");bindFull();$("up-x").onclick=close}
/* sheet */
const sheet=$("sheet"),card=$("card");const close=()=>sheet.classList.remove("on");
sheet.addEventListener("click",e=>{if(e.target===sheet)close()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
const PICKS="⏰🚽👕🥣🪥👟🎒🏫🏠🧼🍎✏️🧸🍽️🛁📖🌙😴🥞🏞️🥪📚🚗🛒🩺💊✂️🏊⚽🎵📺📱📞💻🧩🖍️🎨🤗🚌🍕💧🧃🤫🐶🐱🌳👋🎂🍪🍌🥛🐟⭐❤️🙂😢😠🎮🛝🫧🧱📋🚲🛴🎧🧦🧥🧢🦖🦄🚂✈️🌈☔🍦🍓🥕🌮🍩👶👵👴👩👨👧👦".match(/\p{Extended_Pictographic}(\u200d\p{Extended_Pictographic})*\ufe0f?/gu);
const ALL=(window.BB_EMOJI||[]).filter(r=>r[0]);
const choice={};
const grid=(list,sel)=>list.map(e=>`<button type="button" data-p="${esc(e)}" aria-label="${esc((ALL.find(r=>r[0]===e)||[,e])[1].split(" ").slice(0,3).join(" "))}" aria-pressed="${e===sel}">${pic(e,true)}</button>`).join("");
function picker(id,cur){choice[id]=cur||"";return `<div class="pk" data-pk="${id}">
 <div class="pkcur" id="${id}-cur">${cur?pic(cur):'<span class="note">Pick a picture, search, or use a photo</span>'}</div>
 <div class="pkbtns"><button type="button" class="tbtn" data-ph="cam">${pic("📷")} Take photo</button><button type="button" class="tbtn" data-ph="lib">${pic("🖼️")} Choose photo</button></div>
 <input type="file" accept="image/*" capture="environment" hidden data-in="cam"><input type="file" accept="image/*" hidden data-in="lib">
 <input id="${id}-q" type="search" placeholder="Search pictures, e.g. phone, dog, swing" aria-label="Search pictures" autocomplete="off">
 <div class="picks" id="${id}-g">${grid(PICKS,cur)}</div></div>`}
function findPics(q){q=q.trim().toLowerCase();if(!q)return PICKS;
 const em=q.match(/\p{Extended_Pictographic}(\u200d\p{Extended_Pictographic})*\ufe0f?/gu);if(em)return em;
 const t=q.split(/\s+/);const hit=ALL.filter(([,w])=>{const ws=w.split(" ");return t.every(x=>ws.some(y=>y.startsWith(x)))});
 hit.sort((a,b)=>(a[1].startsWith(t[0])?0:1)-(b[1].startsWith(t[0])?0:1));return hit.slice(0,160).map(r=>r[0])}
function readPhoto(f){return new Promise((ok,no)=>{const u=URL.createObjectURL(f),im=new Image();
 im.onload=()=>{try{const S=320,m=Math.min(im.naturalWidth,im.naturalHeight),c=document.createElement("canvas");c.width=c.height=S;
  const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,S,S);x.drawImage(im,(im.naturalWidth-m)/2,(im.naturalHeight-m)/2,m,m,0,0,S,S);URL.revokeObjectURL(u);ok(c.toDataURL("image/jpeg",.8))}catch(e){no(e)}};
 im.onerror=()=>{URL.revokeObjectURL(u);no(new Error("bad image"))};im.src=u})}
function bindPicks(id){const box=card.querySelector(`[data-pk="${id}"]`),g=$(id+"-g"),q=$(id+"-q");
 const setPick=e=>{choice[id]=e;$(id+"-cur").innerHTML=pic(e);g.querySelectorAll("[aria-pressed=true]").forEach(b=>b.setAttribute("aria-pressed","false"));const b=g.querySelector(`[data-p="${CSS.escape(e)}"]`);if(b)b.setAttribute("aria-pressed","true")};
 g.addEventListener("click",e=>{const b=e.target.closest("[data-p]");if(b)setPick(b.dataset.p)});
 let qt;q.addEventListener("input",()=>{clearTimeout(qt);qt=setTimeout(()=>{const r=findPics(q.value);g.innerHTML=r.length?grid(r,choice[id]):'<p class="note">No pictures for that word. Try another word, or use a photo.</p>';if(r.length===1&&/\p{Extended_Pictographic}/u.test(q.value))setPick(r[0])},120)});
 box.querySelectorAll("[data-ph]").forEach(b=>b.onclick=()=>box.querySelector(`[data-in="${b.dataset.ph}"]`).click());
 box.querySelectorAll("[data-in]").forEach(inp=>inp.onchange=async()=>{const f=inp.files&&inp.files[0];inp.value="";if(!f)return;
  try{setPick(await readPhoto(f))}catch(e){toast("That photo couldn't be opened. Try another one.")}})}
const getPick=id=>choice[id]||"";
const saved=ok=>{if(!ok)toast("Storage is full. Remove some photo tiles, then try again.");return ok};
/* parent lock: press and hold 1.5s (keyboard: Enter) */
document.querySelectorAll("[data-parent],[data-hold]").forEach(pb=>{let t;const bar=pb.querySelector("i");const act=()=>pb.dataset.hold==="ft"?FT.edit():pb.dataset.hold==="play"?Play.settings():openSettings();
 const off=()=>{clearTimeout(t);bar.style.transition="none";bar.style.width="0"};
 pb.addEventListener("pointerdown",e=>{e.preventDefault();bar.style.transition="width 1.5s linear";bar.style.width="100%";t=setTimeout(()=>{off();act()},1500)});
 ["pointerup","pointerleave","pointercancel"].forEach(ev=>pb.addEventListener(ev,off));
 pb.addEventListener("contextmenu",e=>e.preventDefault());
 pb.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();act()}})});
/* touch protection for kid buttons: hold-to-select and ignore repeated taps (parent settings) */
const KIDB=".tile,.scale button,.ftc,.pt";let downT=0,downEl=null,lastSel=0;
document.addEventListener("pointerdown",e=>{const b=e.target.closest(KIDB);downEl=b;downT=Date.now();if(!b||!set.hold||editing)return;b.style.setProperty("--hold",set.hold+"ms");b.classList.remove("hg");void b.offsetWidth;b.classList.add("hg")});
["pointerup","pointercancel"].forEach(n=>document.addEventListener(n,()=>{document.querySelectorAll(".hg").forEach(b=>b.classList.remove("hg"))}));
document.addEventListener("contextmenu",e=>{if(e.target.closest(KIDB))e.preventDefault()});
function accept(ev,b){if(editing)return true;b=b||ev.currentTarget;const now=Date.now();
 if(set.hold&&ev.detail!==0&&(downEl!==b||now-downT<set.hold))return false;
 if(set.gap&&now-lastSel<set.gap)return false;lastSel=now;return true}
document.querySelectorAll("[data-done-edit]").forEach(b=>b.addEventListener("click",()=>{editing=false;Day.cleanup();renderAll()}));
function openSettings(){if(DEMO){toast("Parent settings are in the full app");return}card.innerHTML=`<h2>Parent settings</h2>
 ${fullBlock()}
 ${lockBlock()}
 <h3>Voice</h3>
 <div class="row"><label for="s-lang">Language / Idioma</label><select id="s-lang"><option value="en" ${set.lang!=="es"?"selected":""}>English</option><option value="es" ${set.lang==="es"?"selected":""}>Español</option></select></div>
 <div class="row"><label for="s-rate">Speed</label><input type="range" id="s-rate" min="0.5" max="1.4" step="0.1" value="${set.rate}"></div>
 <div class="row"><label for="s-voice">Voice</label><select id="s-voice"><option value="">Default</option>${voices.map(v=>`<option ${v.name===set.voice?"selected":""}>${esc(v.name)}</option>`).join("")}</select></div>
 <div class="btns"><button class="tbtn" id="s-test">Test voice</button></div>
 <h3>Talk</h3>
 <div class="row"><label for="s-size">Tile size</label><input type="range" id="s-size" min="80" max="170" step="10" value="${set.size}"></div>
 <div class="row"><label><input type="checkbox" id="s-tap" ${set.speakTap?"checked":""}>Say each word when tapped</label></div>
 <div class="row"><label for="s-core">Quick words at the top</label><select id="s-core">${[[12,"12 words"],[24,"24 words (adds it, that, get, put, look, eat, drink, play, in, up, good, what)"]].map(([v,t])=>`<option value="${v}" ${set.core===v?"selected":""}>${t}</option>`).join("")}</select></div>
 <p class="note" style="margin:-6px 0 12px">To hide words your child isn't ready for, tap “Edit tiles &amp; routines” below, then tap the words. Hidden words leave an empty space so the other words never move.</p>
 <div class="btns"><button class="tbtn" id="s-unhide">Show all hidden words (${Talk.hiddenCount()})</button></div>
 <h3>Touch</h3>
 <p class="note" style="margin:0 0 10px">For children who tap by accident or tap many times. Works on Talk, First-Then and Calm.</p>
 <div class="row"><label for="s-hold">Hold to select</label><select id="s-hold">${[[0,"Off: a tap selects"],[300,"Hold 0.3 seconds"],[600,"Hold 0.6 seconds"],[1000,"Hold 1 second"],[1500,"Hold 1.5 seconds"]].map(([v,t])=>`<option value="${v}" ${set.hold===v?"selected":""}>${t}</option>`).join("")}</select></div>
 <div class="row"><label for="s-gap">Ignore repeated taps</label><select id="s-gap">${[[0,"Off"],[500,"For 0.5 seconds"],[1000,"For 1 second"],[2000,"For 2 seconds"]].map(([v,t])=>`<option value="${v}" ${set.gap===v?"selected":""}>${t}</option>`).join("")}</select></div>
 <h3>My Day</h3>
 <div class="row"><label><input type="checkbox" id="s-sday" ${set.speakDay?"checked":""}>Read steps out loud</label></div>
 <div class="btns"><button class="tbtn" id="s-rs">Reset today's checkmarks</button></div>
 <h3>Timer</h3>
 <div class="row"><label><input type="checkbox" id="s-chime" ${set.chime?"checked":""}>Chime and voice when time is up</label></div>
 <h3>Calm</h3>
 <div class="row"><label><input type="checkbox" id="s-cv" ${set.calmVoice?"checked":""}>Say “breathe in” and “breathe out” out loud</label></div>
 <h3>Backup &amp; new phone</h3>
 <p class="note" style="margin:0 0 10px">Save your words, routines and settings, then restore them on another phone or tablet.</p>
 <div class="btns"><button class="tbtn" id="b-file">${isFull()?"":"🔒 "}Save backup file</button><button class="tbtn" id="b-copy">${isFull()?"":"🔒 "}Copy backup code</button></div>
 <div class="btns" style="margin-top:8px"><button class="tbtn" id="r-file">Restore from file</button><button class="tbtn" id="r-code">Restore from code</button></div>
 <input type="file" id="r-input" accept=".json,application/json,text/plain" hidden>
 <div id="b-out"></div>
 <div class="btns" style="margin-top:18px"><button class="tbtn pri" id="s-edit">Edit tiles &amp; routines</button><button class="tbtn" id="s-close">Close</button></div>
 <p class="note">Everything stays on this device. Nothing is sent anywhere.</p>
 <p class="note">Pictures: Twemoji by Twitter, Inc. and contributors, licensed CC-BY 4.0. Picture search words: Emojibase (MIT). Fonts: Fredoka and Atkinson Hyperlegible (SIL Open Font License).</p>`;
 sheet.classList.add("on");
 $("s-rate").oninput=e=>{set.rate=+e.target.value;saveSet()};
 $("s-voice").onchange=e=>{set.voice=e.target.value;saveSet()};
 $("s-test").onclick=()=>speak(L("I want more please"));
 $("s-lang").onchange=e=>{set.lang=e.target.value;set.voice="";saveSet();loadVoices();document.documentElement.lang=set.lang;renderAll();openSettings()};
 $("s-size").oninput=e=>{set.size=+e.target.value;saveSet();Talk.size()};
 $("s-tap").onchange=e=>{set.speakTap=e.target.checked;saveSet()};
 $("s-sday").onchange=e=>{set.speakDay=e.target.checked;saveSet()};
 $("s-chime").onchange=e=>{set.chime=e.target.checked;saveSet()};
 $("s-cv").onchange=e=>{set.calmVoice=e.target.checked;saveSet()};
 $("s-core").onchange=e=>{set.core=+e.target.value;saveSet();Talk.render()};
 $("s-hold").onchange=e=>{set.hold=+e.target.value;saveSet()};
 $("s-gap").onchange=e=>{set.gap=+e.target.value;saveSet()};
 $("s-unhide").onclick=e=>{Talk.unhide();e.target.textContent="Show all hidden words (0)"};
 $("s-rs").onclick=e=>{Day.reset();e.target.textContent="Done ✓"};
 bindBackup();bindFull();
 $("s-edit").onclick=()=>{editing=true;close();if(view!=="talk"&&view!=="day")go("talk");renderAll()};
 $("s-close").onclick=close;bindLock()}

/* ---------- BACKUP / RESTORE ---------- */
/* "full", "early" and the license key are never in a backup and never read from one: the unlock belongs to the device. */
const BKEYS=["settings","tiles","routines","cur","ttab","tmin","hidden","ft","play","playlog"];
function backupObj(){const data={};for(const k of BKEYS){try{const v=localStorage.getItem("dt_"+k);if(v!=null)data[k]=JSON.parse(v)}catch(e){}}return{app:"brightboard",v:1,saved:new Date().toISOString(),data}}
const toB64=s=>{const b=new TextEncoder().encode(s);let o="";for(const c of b)o+=String.fromCharCode(c);return btoa(o)};
const fromB64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s+/g,"")),c=>c.charCodeAt(0)));
function parseBackup(text){text=String(text||"").trim();let o;
 try{o=JSON.parse(text)}catch(e){try{o=JSON.parse(fromB64(text.replace(/^BB1:/,"")))}catch(e2){return null}}
 if(!o||o.app!=="brightboard"||!o.data||typeof o.data!=="object"||Array.isArray(o.data))return null;
 const data={},when=new Date(o.saved);for(const k of BKEYS){if(!Object.prototype.hasOwnProperty.call(o.data,k))continue;const v=Clean[k](o.data[k]);if(v!=null)data[k]=v}
 return{app:"brightboard",v:1,saved:isNaN(when)?"":when.toISOString(),data}}
/* All or nothing: if storage fills up part way, put back what was there. */
function applyBackup(o){const old={};try{for(const k of BKEYS)old[k]=localStorage.getItem("dt_"+k)}catch(e){return false}
 try{for(const k of BKEYS){if(k in o.data)localStorage.setItem("dt_"+k,JSON.stringify(o.data[k]))}localStorage.removeItem("dt_done");return true}
 catch(e){try{for(const k of BKEYS)localStorage.removeItem("dt_"+k);for(const k of BKEYS)if(old[k]!=null)localStorage.setItem("dt_"+k,old[k])}catch(e2){}return false}}
function bOut(html){$("b-out").innerHTML=`<div class="note" style="margin-top:10px">${html}</div>`}
function confirmRestore(o){const n=(o.data.tiles||[]).length,r=Object.keys(o.data.routines||{}).length,d=o.saved?new Date(o.saved).toLocaleDateString():"";
 card.innerHTML=`<h2>Restore this backup?</h2><p>Saved ${esc(d)}: ${n} custom word${n===1?"":"s"} and ${r} routine${r===1?"":"s"}.</p><p class="note">This replaces the words, routines and settings on this device. Only restore a backup you made yourself or got from someone you trust.</p>${CFG.paywall&&!isFull()?'<p class="note">Your license key is not part of a backup. Enter it in Parent settings to unlock the full version here.</p>':""}
 <div class="btns" style="margin-top:14px"><button class="tbtn" id="rc-no">Cancel</button><button class="tbtn pri" id="rc-yes">Restore</button></div>`;
 sheet.classList.add("on");$("rc-no").onclick=openSettings;
 $("rc-yes").onclick=()=>{if(applyBackup(o)){card.innerHTML=`<h2>Restored ✓</h2><p>Reloading…</p>`;setTimeout(()=>location.reload(),700)}else{card.innerHTML=`<h2>Couldn't restore</h2><p>This device isn't letting the app save data. If you're in private browsing, open the app in a normal window.</p><div class="btns"><button class="tbtn" id="rc-x">Close</button></div>`;$("rc-x").onclick=close}}}
function bindBackup(){
 $("b-file").onclick=async()=>{if(!isFull()){openUpgrade("Backup is part of Brightboard Full");return}const txt=JSON.stringify(backupObj(),null,1),name="brightboard-backup-"+new Date().toISOString().slice(0,10)+".json";
  try{const f=new File([txt],name,{type:"application/json"});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:"Brightboard backup"});bOut("Backup shared. Save it to Files, email it to yourself, or AirDrop it to the new device.");return}}catch(e){if(e&&e.name==="AbortError")return}
  try{const u=URL.createObjectURL(new Blob([txt],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);bOut("Backup file saved to your downloads. If nothing downloaded, use “Copy backup code” instead.")}catch(e){bOut("This browser can't save files. Use “Copy backup code” instead.")}};
 $("b-copy").onclick=async()=>{if(!isFull()){openUpgrade("Backup is part of Brightboard Full");return}const code="BB1:"+toB64(JSON.stringify(backupObj()));
  let ok=false;try{await navigator.clipboard.writeText(code);ok=true}catch(e){}
  bOut((ok?"<b>Copied.</b> Paste it into a note, text or email to yourself, then use “Restore from code” on the new device.":"Select all the text below and copy it, then use “Restore from code” on the new device.")+`<input id="b-code" readonly value="${esc(code)}" style="margin-top:8px" aria-label="Backup code">`);
  const i=$("b-code");i.addEventListener("focus",()=>i.select())};
 $("r-file").onclick=()=>$("r-input").click();
 $("r-input").onchange=async e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const o=parseBackup(await f.text());if(o)confirmRestore(o);else bOut("That file isn't a Brightboard backup.")};
 $("r-code").onclick=()=>{bOut(`<label for="r-paste" style="font-weight:700">Paste the backup code</label><input id="r-paste" placeholder="BB1:…" style="margin-top:6px"><div class="btns" style="margin-top:8px"><button class="tbtn pri" id="r-go">Restore</button></div>`);
  $("r-paste").focus();$("r-go").onclick=()=>{const o=parseBackup($("r-paste").value);if(o)confirmRestore(o);else{$("r-paste").setAttribute("aria-invalid","true");$("r-paste").insertAdjacentHTML("afterend",'<p class="note" style="color:#c62828">That code didn\'t work. Make sure you copied all of it.</p>')}}}}

/* ---------- TALK ---------- */
const Talk=(()=>{
const CORE=[["I","🙋","who"],["you","👉","who"],["want","🤲","do"],["more","➕","do"],["help","🆘","do"],["stop","✋","no"],["yes","👍","social"],["no","👎","no"],["all done","🏁","social"],["go","🟢","do"],["like","❤️","desc"],["don't","🚫","no"],
 ["it","📦","who"],["that","👆","who"],["get","✊","do"],["put","🫳","do"],["look","👀","do"],["eat","🍴","do"],["drink","🥤","do"],["play","🧸","do"],["in","📥","misc"],["up","⬆️","misc"],["good","👌","desc"],["what","❓","social"]];
const CATS={
 "Feelings":["😊",[["happy","😊"],["sad","😢"],["mad","😠"],["scared","😨"],["tired","😴"],["sick","🤒"],["excited","🤩"],["calm","😌"],["frustrated","😤"],["silly","🤪"],["bored","🥱"],["hurt","🤕"],["worried","😟"],["shy","😳"],["proud","😎"],["confused","😕"],["surprised","😮"],["love","🥰"],["nervous","😬"],["okay","🙂"]],"desc"],
 "Needs":["🧩",[["bathroom","🚽"],["break","⏸️"],["quiet","🤫"],["hug","🤗"],["water","💧"],["hungry","🍽️"],["too loud","🔊"],["hurts","🩹"],["sleep","🛏️"],["wait","⏳"],["my turn","🙋"],["leave me alone","🚪"],["headphones","🎧"],["blanket","🛌"],["medicine","💊"],["too hot","🥵"],["too cold","🥶"],["help me","🆘"],["new diaper","🧷"],["wash hands","🧼"]],"thing"],
 "Food":["🍎",[["apple","🍎"],["banana","🍌"],["pizza","🍕"],["chicken","🍗"],["rice","🍚"],["noodles","🍜"],["sandwich","🥪"],["cereal","🥣"],["cookie","🍪"],["fries","🍟"],["grapes","🍇"],["snack","🥨"],["strawberry","🍓"],["orange","🍊"],["watermelon","🍉"],["carrot","🥕"],["broccoli","🥦"],["corn","🌽"],["egg","🥚"],["pancakes","🥞"],["bread","🍞"],["cheese","🧀"],["hot dog","🌭"],["burger","🍔"],["taco","🌮"],["soup","🍲"],["yogurt","🍨"],["ice cream","🍦"],["candy","🍬"],["popcorn","🍿"]],"thing"],
 "Drinks":["🥤",[["water","💧"],["milk","🥛"],["juice","🧃"],["chocolate milk","🍫"],["smoothie","🥤"],["cup","🥤"],["ice","🧊"],["hot chocolate","☕"],["straw","🥤"],["more please","🙏"]],"thing"],
 "Play":["🧸",[["tablet","📱"],["phone","📱"],["TV","📺"],["blocks","🧱"],["ball","⚽"],["outside","🌳"],["slide","🛝"],["swing","🎠"],["music","🎵"],["draw","🖍️"],["paint","🎨"],["book","📖"],["cars","🚗"],["train","🚂"],["bubbles","🫧"],["game","🎮"],["puzzle","🧩"],["dolls","🪆"],["dinosaurs","🦖"],["bike","🚲"],["scooter","🛴"],["trampoline","🤸"],["sand","🏖️"],["swim","🏊"],["computer","💻"],["dance","💃"]],"thing"],
 "Places":["🏠",[["home","🏠"],["school","🏫"],["park","🏞️"],["car","🚗"],["store","🛒"],["outside","🌳"],["bedroom","🛏️"],["bathroom","🛁"],["kitchen","🍳"],["grandma's","👵"],["pool","🏊"],["beach","🏖️"],["doctor","🩺"],["dentist","🦷"],["restaurant","🍽️"],["library","📚"],["church","⛪"],["playground","🛝"],["bus","🚌"],["airplane","✈️"]],"thing"],
 "People":["👪",[["mom","👩"],["dad","👨"],["sister","👧"],["brother","👦"],["baby","👶"],["teacher","🧑‍🏫"],["friend","🧒"],["grandma","👵"],["grandpa","👴"],["aunt","👩‍🦱"],["uncle","👨‍🦱"],["cousin","🧑"],["doctor","🧑‍⚕️"],["bus driver","🧑‍✈️"],["police","👮"],["me","🙋"]],"who"],
 "Actions":["🏃",[["eat","🍴"],["drink","🥤"],["play","🧸"],["look","👀"],["open","📂"],["close","🔒"],["get","✊"],["give","🤲"],["come","👋"],["sit","🪑"],["stand","🧍"],["walk","🚶"],["run","🏃"],["jump","🦘"],["read","📖"],["watch","📺"],["listen","👂"],["sing","🎤"],["call","📞"],["wash","🧼"],["clean up","🧹"],["finish","🏁"],["turn on","💡"],["turn off","🌑"]],"do"],
 "Clothes":["👕",[["shirt","👕"],["pants","👖"],["shoes","👟"],["socks","🧦"],["jacket","🧥"],["hat","🧢"],["dress","👗"],["pajamas","🛌"],["gloves","🧤"],["scarf","🧣"],["boots","🥾"],["glasses","👓"],["backpack","🎒"],["too tight","😣"]],"thing"],
 "Body":["🖐️",[["head","🙆"],["eyes","👀"],["ears","👂"],["nose","👃"],["mouth","👄"],["teeth","🦷"],["hand","✋"],["arm","💪"],["leg","🦵"],["foot","🦶"],["tummy","🤰"],["back","🔙"],["it hurts here","🤕"],["itchy","🐜"]],"thing"],
 "Animals":["🐶",[["dog","🐶"],["cat","🐱"],["fish","🐟"],["bird","🐦"],["horse","🐴"],["cow","🐮"],["pig","🐷"],["chicken","🐔"],["duck","🦆"],["bunny","🐰"],["bear","🐻"],["lion","🦁"],["panda","🐼"],["elephant","🐘"],["giraffe","🦒"],["frog","🐸"],["turtle","🐢"],["shark","🦈"],["bug","🐛"],["butterfly","🦋"]],"thing"],
 "Weather":["🌤️",[["sunny","☀️"],["cloudy","☁️"],["rain","🌧️"],["storm","⛈️"],["snow","❄️"],["windy","🌬️"],["rainbow","🌈"],["hot","🔥"],["cold","🥶"],["day","🌞"],["night","🌙"],["umbrella","☂️"]],"thing"],
 "Talk":["💬",[["hi","👋"],["bye","👋"],["please","🙏"],["thank you","💐"],["sorry","😔"],["I love you","❤️"],["my name is","🏷️"],["what?","❓"],["where?","📍"],["who?","🧐"],["when?","🕐"],["why?","🤔"],["how are you?","🙂"],["good job","🌟"],["again","🔁"],["I don't know","🤷"],["look at me","👀"],["excuse me","✋"],["good morning","🌅"],["good night","🌙"]],"social"]};
const COLORS={who:"People (yellow)",do:"Action (green)",desc:"Describe (blue)",thing:"Thing (orange)",social:"Social (pink)",no:"No / stop (red)",misc:"Other (purple)"};
let custom=load("tiles",[]),tab=load("ttab","Feelings"),sentence=[];
/* hidden words keep their space so every other word stays where the child's hand expects it */
const hidden=new Set(load("hidden",[]));
const tile=(w,e,c,o={})=>{const h=!!o.k&&hidden.has(o.k);if(h&&!editing)return '<div class="tile gap" aria-hidden="true"></div>';if(!o.cu)w=L(w);
 c=okColor(c);
 return `<button class="tile ${c}${o.cu?" custom":""}${h?" hid":""}" data-w="${esc(w)}" data-e="${esc(e)}" data-c="${c}"${o.k?` data-k="${esc(o.k)}"`:""}${o.cu?` data-i="${o.i}"`:""}${editing&&o.k?` aria-pressed="${!h}" aria-label="${esc(w)}, ${h?"hidden":"shown"}"`:""}>${h?`<span class="hb" aria-hidden="true">${pic("🙈")}</span>`:""}<span class="e" aria-hidden="true">${pic(e)}</span><span class="w">${esc(w)}</span>${o.cu?'<span class="x" aria-label="Remove">✕</span>':""}</button>`};
function size(){document.documentElement.style.setProperty("--t",set.size+"px")}
function renderSent(){const el=$("sent");el.innerHTML=sentence.length?sentence.map(s=>`<div class="chip ${okColor(s.c)}"><b>${pic(s.e)}</b>${esc(s.w)}</div>`).join(""):'<span class="ph">Tap pictures to make a sentence</span>';el.scrollLeft=el.scrollWidth}
const DEMO_CATS=["Feelings","Food"];
function tabs(){const t=Object.keys(CATS);if(custom.length||editing)t.push("Mine");if(!t.includes(tab))tab=t[0];return t}
function render(){size();renderSent();
 $("core").classList.toggle("core24",set.core===24);$("core").innerHTML=CORE.slice(0,set.core===24?24:12).map(([w,e,c])=>tile(w,e,c,{k:"core:"+w})).join("");
 $("ttabs").innerHTML=tabs().map(n=>{const lk=DEMO&&!DEMO_CATS.includes(n);return `<button class="tab${lk?" locked":""}" role="tab" aria-selected="${n===tab}" data-t="${esc(n)}"><span aria-hidden="true">${pic(lk?"🔒":n==="Mine"?"⭐":CATS[n][0])}</span>${esc(L(n))}</button>`}).join("");
 let h;if(tab==="Mine")h=custom.map((t,i)=>tile(t.w,t.e,t.c,{i,cu:true})).join("")||'<p class="note">No custom tiles yet. Tap “+ Add tile”.</p>';
 else{const[,items,c]=CATS[tab];h=items.map(([w,e])=>tile(w,e,c,{k:tab+":"+w})).join("")+custom.map((t,i)=>t.cat===tab?tile(t.w,t.e,t.c,{i,cu:true}):"").join("")}
 $("cat").innerHTML=h}
function onTile(ev){const b=ev.target.closest(".tile");if(!b)return;
 if(editing){if(ev.target.closest(".x")&&b.dataset.i!=null){custom.splice(+b.dataset.i,1);store.set("tiles",custom);render()}
  else if(b.dataset.k){const k=b.dataset.k;if(hidden.has(k))hidden.delete(k);else hidden.add(k);store.set("hidden",[...hidden]);render()}return}
 if(!accept(ev,b))return;
 sentence.push({w:b.dataset.w,e:b.dataset.e,c:b.dataset.c});renderSent();if(set.speakTap)speak(b.dataset.w);flash(b,"flash")}
$("core").addEventListener("click",onTile);$("cat").addEventListener("click",onTile);
$("ttabs").addEventListener("click",e=>{const t=e.target.closest(".tab");if(!t)return;if(DEMO&&!DEMO_CATS.includes(t.dataset.t)){toast("All categories are in the full app");return}tab=t.dataset.t;store.set("ttab",tab);render()});
$("say").addEventListener("click",()=>{if(sentence.length)speak(sentence.map(s=>s.w).join(" "))});
$("undo").addEventListener("click",()=>{sentence.pop();renderSent()});
$("clear").addEventListener("click",()=>{sentence=[];renderSent()});
$("addTile").addEventListener("click",()=>{if(!isFull()&&custom.length>=CFG.freeTiles){openUpgrade(`The free version includes ${CFG.freeTiles} custom words`);return}card.innerHTML=`<h2>Add a tile</h2>
 <div class="row"><label for="nw">Word or phrase (what it says)</label><input id="nw" maxlength="40" placeholder="e.g. goldfish crackers"></div>
 <div class="row"><label for="ne-q">Picture</label>${picker("ne")}</div>
 <div class="row"><label for="nc">Colour / word type</label><select id="nc">${Object.entries(COLORS).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select></div>
 <div class="row"><label for="nt">Put it in</label><select id="nt">${[...Object.keys(CATS),"Mine"].map(c=>`<option ${c===tab?"selected":""}>${c}</option>`).join("")}</select></div>
 <div class="btns"><button class="tbtn" id="cx">Cancel</button><button class="tbtn pri" id="sv">Save tile</button></div>`;
 sheet.classList.add("on");bindPicks("ne");$("cx").onclick=close;
 $("sv").onclick=()=>{const w=$("nw").value.trim();if(!w){$("nw").focus();return}custom.push({w,e:getPick("ne")||"⭐",c:$("nc").value,cat:$("nt").value});if(!saved(store.set("tiles",custom))){custom.pop();return}tab=$("nt").value;close();render()}});
return{render,size,hiddenCount:()=>hidden.size,unhide(){hidden.clear();store.set("hidden",[]);render()}};
})();

/* ---------- MY DAY ---------- */
const Day=(()=>{
const DEFAULTS={
 "Morning":["🌅",[["Wake up","⏰","7:00"],["Bathroom","🚽"],["Get dressed","👕"],["Eat breakfast","🥣","7:20"],["Brush teeth","🪥"],["Shoes on","👟"],["Backpack","🎒"],["Go to school","🏫","7:45"]]],
 "After school":["🏠",[["Come home","🏠","3:30"],["Wash hands","🧼"],["Snack","🍎"],["Homework","✏️","4:00"],["Play time","🧸"],["Dinner","🍽️","6:00"]]],
 "Bedtime":["🌙",[["Bath","🛁","7:30"],["Pajamas","👕"],["Brush teeth","🪥"],["Bathroom","🚽"],["Story","📖","8:00"],["Lights off","🌙"],["Sleep","😴"]]],
 "Weekend":["☀️",[["Wake up","⏰"],["Breakfast","🥞"],["Get dressed","👕"],["Park","🏞️"],["Lunch","🥪"],["Quiet time","📚"],["Family time","👪"]]]};
const fresh=()=>{const r={};for(const[k,[i,s]] of Object.entries(DEFAULTS))r[k]={icon:i,steps:s.map(([w,e,t])=>({w,e,t:t||""}))};return r};
let R=load("routines",null)||fresh(),cur=load("cur","Morning"),done=store.get("done",{});
if(!R[cur])cur=Object.keys(R)[0];
const today=new Date().toDateString();if(store.get("day","")!==today){done={};store.set("day",today)}
const save=()=>{store.set("routines",R);store.set("cur",cur);store.set("done",done)};
const firstR=()=>Object.keys(R)[0],okR=k=>isFull()||k===firstR();
const D=()=>done[cur]||(done[cur]=[]),S=()=>R[cur].steps,nowI=()=>S().findIndex((s,i)=>!D().includes(i));
const say=t=>{if(set.speakDay)speak(t)};
function render(){
 if(!okR(cur))cur=firstR();
 $("dtabs").innerHTML=Object.entries(R).map(([k,v])=>`<button class="tab${okR(k)?"":" locked"}" role="tab" aria-selected="${k===cur}" data-k="${esc(k)}"${okR(k)?"":' aria-label="'+esc(k)+', locked"'}><span aria-hidden="true">${pic(okR(k)?v.icon:"🔒")}</span>${esc(L(k))}</button>`).join("");
 const st=S(),n=nowI(),all=st.length>0&&n===-1;
 $("hero").style.display=all||!st.length?"none":"";$("yay").classList.toggle("on",all&&!editing);
 if(n>-1){const s=st[n];$("now").innerHTML=`<span class="tag">Now</span><span class="e" aria-hidden="true">${pic(s.e)}</span><span class="w">${esc(L(s.w))}</span><span class="hint">Tap when done ✓</span>`;
  const x=st.findIndex((q,i)=>i>n&&!D().includes(i));
  $("next").innerHTML=`<span class="tag">Next</span><span class="e" aria-hidden="true">${pic(x>-1?st[x].e:"🌟")}</span><span class="w">${esc(L(x>-1?st[x].w:"All done!"))}</span>`}
 $("progbar").style.width=(st.length?D().length/st.length*100:0)+"%";
 $("steps").innerHTML=st.length?st.map((s,i)=>{const d=D().includes(i);return `<div class="step${d?" is-done":""}${i===n?" is-now":""}" role="button" tabindex="0" data-i="${i}"><span class="e" aria-hidden="true">${pic(s.e)}</span><span class="w">${esc(L(s.w))}</span>${s.t?`<span class="t">${esc(s.t)}</span>`:""}<span class="c" aria-label="${d?"done":"not done"}">${d?"✓":""}</span><span class="ed"><button data-a="up" aria-label="Move up">↑</button><button data-a="down" aria-label="Move down">↓</button><button data-a="edit" aria-label="Edit">✎</button><button class="del" data-a="del" aria-label="Remove">✕</button></span></div>`}).join(""):'<p class="note">No steps yet. Hold ⚙︎, then “Edit”, to add some.</p>'}
function toggle(i){const d=D(),k=d.indexOf(i);if(k>-1)d.splice(k,1);else{d.push(i);if(d.length===S().length){say(L("All done! Great job!"));confetti()}else{const n=nowI();if(n>-1)say(L("Now, ")+L(S()[n].w))}}save();render();flash($("now"),"pop")}
$("now").addEventListener("click",()=>{const n=nowI();if(n>-1)toggle(n)});
$("dtabs").addEventListener("click",e=>{const t=e.target.closest(".tab");if(!t)return;if(!okR(t.dataset.k)){if(editing)openUpgrade("More routines come with Brightboard Full");else toast(DEMO?"All routines are in the full app":"Parents: unlock more routines in ⚙︎ settings");return}cur=t.dataset.k;save();render();const n=nowI();if(n>-1)say(cur+". Now, "+S()[n].w)});
$("steps").addEventListener("click",e=>{const row=e.target.closest(".step");if(!row)return;const i=+row.dataset.i,a=e.target.closest("[data-a]")?.dataset.a;
 if(editing){if(!a)return;const st=S();
  if(a==="up"&&i>0)[st[i-1],st[i]]=[st[i],st[i-1]];
  if(a==="down"&&i<st.length-1)[st[i+1],st[i]]=[st[i],st[i+1]];
  if(a==="del")st.splice(i,1);
  if(a==="edit"){openStep(i);return}
  done[cur]=[];save();render();return}
 toggle(i)});
$("steps").addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("step")){e.preventDefault();e.target.click()}});
$("again").addEventListener("click",()=>{done[cur]=[];save();render();if(S()[0])say(L("Now, ")+L(S()[0].w))});
$("yayE").innerHTML=pic("🌟");
function openStep(i){const s=i!=null?S()[i]:{w:"",e:"",t:""};card.innerHTML=`<h2>${i!=null?"Edit step":"Add a step"}</h2>
 <div class="row"><label for="sw">Step name</label><input id="sw" maxlength="40" value="${esc(s.w)}" placeholder="e.g. Take medicine"></div>
 <div class="row"><label for="se-q">Picture</label>${picker("se",s.e)}</div>
 <div class="row"><label for="stt">Time (optional)</label><input id="stt" maxlength="10" value="${esc(s.t)}" placeholder="e.g. 7:30"></div>
 <div class="btns"><button class="tbtn" id="cx">Cancel</button><button class="tbtn pri" id="sv">Save</button></div>`;sheet.classList.add("on");bindPicks("se");
 $("cx").onclick=close;$("sv").onclick=()=>{const w=$("sw").value.trim();if(!w){$("sw").focus();return}const n={w,e:getPick("se")||"⭐",t:$("stt").value.trim()};const old=i!=null?S()[i]:null;if(i!=null)S()[i]=n;else S().push(n);done[cur]=[];if(!saved(store.set("routines",R))){if(i!=null)S()[i]=old;else S().pop();return}save();close();render()}}
$("addStep").addEventListener("click",()=>openStep(null));
$("addRoutine").addEventListener("click",()=>{if(!isFull()){openUpgrade("Your own routines come with Brightboard Full");return}card.innerHTML=`<h2>New routine</h2>
 <div class="row"><label for="rn">Name</label><input id="rn" maxlength="24" placeholder="e.g. Doctor visit"></div>
 <div class="row"><label for="ri-q">Icon</label>${picker("ri")}</div>
 <div class="btns"><button class="tbtn" id="cx">Cancel</button><button class="tbtn pri" id="sv">Create</button></div>
 <p class="note">To delete a routine, remove all its steps. Empty routines disappear when you tap Done.</p>`;sheet.classList.add("on");bindPicks("ri");
 $("cx").onclick=close;$("sv").onclick=()=>{let n=$("rn").value.trim();if(!n){$("rn").focus();return}if(n in {})n+=" routine";if(!R[n])R[n]={icon:getPick("ri")||"📋",steps:[]};cur=n;save();close();render()}});
return{render,reset(){done={};save();render()},cleanup(){for(const k of Object.keys(R))if(!R[k].steps.length&&Object.keys(R).length>1)delete R[k];if(!R[cur])cur=Object.keys(R)[0];save()}};
})();

/* ---------- FIRST / THEN ---------- */
const FT=(()=>{
const PAIRS=[[["Homework","✏️"],["Play time","🧸"]],[["Get dressed","👕"],["Breakfast","🥞"]],[["Shoes on","👟"],["Park","🏞️"]],[["Dinner","🍽️"],["TV","📺"]],[["Bath","🛁"],["Story","📖"]],[["Brush teeth","🪥"],["Book","📖"]],[["Clean up","🧹"],["Tablet","📱"]],[["Doctor","🩺"],["Ice cream","🍦"]]];
let F=Object.assign({a:{w:"Homework",e:"✏️"},b:{w:"Play time",e:"🧸"},d:false},load("ft",{}));
const es=()=>set.lang==="es",save=()=>store.set("ft",F);
const sayPair=()=>speak(es()?`Primero, ${L(F.a.w)}. Después, ${L(F.b.w)}.`:`First, ${F.a.w}. Then, ${F.b.w}.`);
const face=(tag,x)=>`<span class="tag">${esc(L(tag))}</span><span class="e" aria-hidden="true">${pic(x.e)}</span><span class="w">${esc(L(x.w))}</span>`;
function render(){const A=$("ftA");A.classList.toggle("is-done",!!F.d);A.innerHTML='<span class="ok" aria-hidden="true">✓</span>'+face("First",F.a);
 A.setAttribute("aria-label",`${L("First")}: ${L(F.a.w)}${F.d?", done":". Tap when done"}`);$("ftB").innerHTML=face("Then",F.b)}
$("ftA").addEventListener("click",ev=>{if(!accept(ev))return;F.d=!F.d;save();render();flash($("ftA"),"pop");
 if(F.d){speak(es()?`¡Terminaste ${L(F.a.w)}! Ahora, ${L(F.b.w)}.`:`${F.a.w} is done! Now, ${F.b.w}!`);confetti()}});
$("ftB").addEventListener("click",ev=>{if(!accept(ev))return;flash($("ftB"),"pop");if(F.d)speak(L(F.b.w)+"!");else sayPair()});
$("ftSay").addEventListener("click",sayPair);
$("ftAgain").addEventListener("click",()=>{F.d=false;save();render()});
function edit(){card.innerHTML=`<h2>First, then</h2>
 <h3 style="margin-top:0">Quick pick</h3><div class="pairs">${PAIRS.map(([a,b],i)=>`<button type="button" data-pp="${i}">${pic(a[1])} ${esc(L(a[0]))} ➜ ${pic(b[1])} ${esc(L(b[0]))}</button>`).join("")}</div>
 <h3>First (the thing to do)</h3><div class="row"><label for="fa-w">Word</label><input id="fa-w" maxlength="40" value="${esc(F.a.w)}"></div><div class="row"><label for="fa-q">Picture</label>${picker("fa",F.a.e)}</div>
 <h3>Then (the reward)</h3><div class="row"><label for="fb-w">Word</label><input id="fb-w" maxlength="40" value="${esc(F.b.w)}"></div><div class="row"><label for="fb-q">Picture</label>${picker("fb",F.b.e)}</div>
 <div class="btns"><button class="tbtn" id="cx">Cancel</button><button class="tbtn pri" id="sv">Save</button></div>`;
 sheet.classList.add("on");bindPicks("fa");bindPicks("fb");$("cx").onclick=close;
 card.querySelector(".pairs").addEventListener("click",e=>{const b=e.target.closest("[data-pp]");if(!b)return;const[a,c]=PAIRS[+b.dataset.pp];F={a:{w:a[0],e:a[1]},b:{w:c[0],e:c[1]},d:false};save();close();render();sayPair()});
 $("sv").onclick=()=>{const aw=$("fa-w").value.trim(),bw=$("fb-w").value.trim();if(!aw){$("fa-w").focus();return}if(!bw){$("fb-w").focus();return}
  const old=F;F={a:{w:aw,e:getPick("fa")||"⭐"},b:{w:bw,e:getPick("fb")||"⭐"},d:false};if(!saved(store.set("ft",F))){F=old;return}close();render()}}
return{render,edit};
})();

/* ---------- CALM ---------- */
const Calm=(()=>{
const es=()=>set.lang==="es";
const SCALE=[["Calm","😌","I feel calm.","Me siento tranquilo."],["A little upset","😕","I'm a little upset.","Estoy un poco molesto."],["Upset","😟","I'm upset.","Estoy molesto."],["Very upset","😤","I'm very upset.","Estoy muy molesto."],["Too much!","😭","It's too much! I need help.","¡Es demasiado! Necesito ayuda."]];
const FEEL=[["happy","😊"],["sad","😢"],["mad","😠"],["scared","😨"],["worried","😟"],["frustrated","😤"],["tired","😴"],["okay","🙂"]];
const NEED=[["break","⏸️","I need a break.","Necesito un descanso."],["quiet","🤫","I need quiet.","Necesito silencio."],["hug","🤗","I need a hug.","Necesito un abrazo."],["squeeze","🫂","I need a squeeze.","Necesito un apretón."],["headphones","🎧","I need my headphones.","Necesito mis audífonos."],["blanket","🛌","I need my blanket.","Necesito mi cobija."],["water","💧","I need water.","Necesito agua."],["walk","🚶","I need to take a walk.","Necesito caminar."],["space","🚪","I need space.","Necesito espacio."],["help","🆘","I need help.","Necesito ayuda."]];
const t=(w,e,c,say)=>`<button class="tile ${c}" data-say="${esc(say)}"><span class="e" aria-hidden="true">${pic(e)}</span><span class="w">${esc(L(w))}</span></button>`;
function render(){$("scale").innerHTML=SCALE.map(([w,e,en,sp],i)=>`<button class="l${i+1}" data-say="${esc(es()?sp:en)}"><b aria-hidden="true">${pic(e)}</b>${i+1}<br>${esc(L(w))}</button>`).join("");
 $("feel").innerHTML=FEEL.map(([w,e])=>t(w,e,"desc",(es()?"Me siento ":"I feel ")+L(w))).join("");
 $("need").innerHTML=NEED.map(([w,e,en,sp])=>t(w,e,"thing",es()?sp:en)).join("")}
$("v-calm").addEventListener("click",ev=>{const b=ev.target.closest("[data-say]");if(!b||!accept(ev,b))return;speak(b.dataset.say);flash(b,"flash")});
let bT=null,phase=0;
function step(){if(phase>=12){stop();$("orbT").textContent=L("Great breathing!");if(set.calmVoice)speak(L("Great breathing!"));return}
 const inn=phase%2===0;$("orb").classList.toggle("in",inn);$("orbT").textContent=L(inn?"Breathe in":"Breathe out");if(set.calmVoice)speak(L(inn?"Breathe in":"Breathe out"));phase++}
function stop(){clearInterval(bT);bT=null;$("orb").classList.remove("in");$("bGo").textContent="Start breathing";$("orbT").textContent=L("Let's breathe")}
$("bGo").addEventListener("click",()=>{if(bT){stop();return}phase=0;$("bGo").textContent="Stop";step();bT=setInterval(step,4500)});
return{render,stop};
})();

/* ---------- TIMER ---------- */
const Timer=(()=>{
const PRE=DEMO?[1]:[1,2,3,5,10,15];
let total=(DEMO?1:load("tmin",5))*60,left=total,running=false,endAt=0,tick=null,lock=null;
const fmt=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
function draw(){const f=total?left/total:0,a=f*2*Math.PI,cx=100,cy=100,r=88;
 const x=cx+r*Math.sin(a),y=cy-r*Math.cos(a),big=a>Math.PI?1:0;
 const wedge=f>=.9999?`<circle cx="100" cy="100" r="${r}" fill="var(--no)"/>`:f<=0?"":`<path d="M100 100 L100 ${cy-r} A${r} ${r} 0 ${big} 1 ${x.toFixed(2)} ${y.toFixed(2)} Z" fill="var(--no)"/>`;
 let ticks="";for(let i=0;i<60;i++){const t=i/60*2*Math.PI,l=i%5?4:9;ticks+=`<line x1="${100+95*Math.sin(t)}" y1="${100-95*Math.cos(t)}" x2="${100+(95-l)*Math.sin(t)}" y2="${100-(95-l)*Math.cos(t)}" stroke="var(--soft)" stroke-width="${i%5?.6:1.4}"/>`}
 $("dsvg").innerHTML=`<circle cx="100" cy="100" r="98" fill="var(--panel)" stroke="var(--line)" stroke-width="2"/>${wedge}${ticks}<circle cx="100" cy="100" r="5" fill="var(--ink)"/>`;
 $("tread").textContent=fmt(left);$("tgo").textContent=running?"Pause":left<total&&left>0?"Resume":"Start"}
function presets(){$("presets").innerHTML=PRE.map(m=>`<button data-m="${m}" aria-pressed="${total===m*60}">${m} min</button>`).join("")}
function chime(){if(!set.chime)return;try{const C=new(window.AudioContext||window.webkitAudioContext)();[0,.35,.7].forEach((d,i)=>{const o=C.createOscillator(),g=C.createGain();o.frequency.value=[784,988,1175][i];o.connect(g);g.connect(C.destination);g.gain.setValueAtTime(.0001,C.currentTime+d);g.gain.exponentialRampToValueAtTime(.3,C.currentTime+d+.02);g.gain.exponentialRampToValueAtTime(.0001,C.currentTime+d+.6);o.start(C.currentTime+d);o.stop(C.currentTime+d+.65)});setTimeout(()=>speak(L("Time's up! All done.")),1200)}catch(e){}}
async function wake(on){try{if(on&&navigator.wakeLock)lock=await navigator.wakeLock.request("screen");else if(lock){lock.release();lock=null}}catch(e){}}
function stop(){running=false;clearInterval(tick);wake(false)}
function start(){if(left<=0)left=total;running=true;endAt=Date.now()+left*1000;$("tdone").classList.remove("on");wake(true);
 tick=setInterval(()=>{left=(endAt-Date.now())/1000;if(left<=0){left=0;stop();$("tdone").innerHTML=pic("🎉")+" All done!";$("tdone").classList.add("on");chime();confetti()}draw()},200);draw()}
$("tgo").addEventListener("click",()=>{if(running){stop();draw()}else start()});
$("treset").addEventListener("click",()=>{stop();left=total;$("tdone").classList.remove("on");draw()});
$("tplus").addEventListener("click",()=>{total+=60;if(running)endAt+=60000;else left+=60;$("tdone").classList.remove("on");presets();draw()});
$("presets").addEventListener("click",e=>{const b=e.target.closest("[data-m]");if(!b)return;stop();total=+b.dataset.m*60;left=total;store.set("tmin",+b.dataset.m);$("tdone").classList.remove("on");presets();draw()});
document.addEventListener("visibilitychange",()=>{if(running&&!document.hidden)wake(true)});
return{render(){presets();draw()}};
})();

/* ---------- LOOK, FIND, SAY (game) ---------- */
const Play=(()=>{
const es=()=>set.lang==="es";
const P=Object.assign({mode:"spot",set:"things",lvl:0,talk:0,voice:true,calm:false,stars:0},load("play",{}));
const saveP=()=>store.set("play",P);
let log=load("playlog",[]);
const R=n=>Math.floor(Math.random()*n),pick=a=>a[R(a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const SH=["circle","square","triangle","star","heart","diamond"];
const CO={red:"#e63946",blue:"#2f6fde",yellow:"#f4c20d",green:"#2a9d5c",purple:"#8a4fd8",orange:"#f77f00"};
const CN=Object.keys(CO);
const K="#1a2233";
const TH={
  apple:c=>`<path d="M50 30c-8-8-30-8-34 14-4 22 12 44 24 44 4 0 6-2 10-2s6 2 10 2c12 0 28-22 24-44-4-22-26-22-34-14z" fill="${c}"/><path d="M50 30q0-12 8-18" stroke="#6b4423" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M54 22q14-12 24-4-10 10-24 4z" fill="#2a9d5c"/>`,
  ball:c=>`<circle cx="50" cy="50" r="38" fill="${c}"/><path d="M14 46q36 14 72 0M50 12q-16 38 0 76" stroke="#fff" stroke-width="5" fill="none" opacity=".85"/>`,
  cup:c=>`<path d="M66 42h8a11 11 0 0 1 0 22h-10" stroke="${c}" stroke-width="7" fill="none"/><path d="M18 30h50l-6 52a6 6 0 0 1-6 5H30a6 6 0 0 1-6-5z" fill="${c}"/><path d="M34 22q-4-6 0-12M48 22q-4-6 0-12" stroke="#9aa8b8" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  fish:c=>`<path d="M72 50l18-17v34z" fill="${c}"/><path d="M10 50c14-24 48-28 66 0-18 28-52 24-66 0z" fill="${c}"/><circle cx="28" cy="46" r="4.5" fill="${K}"/>`,
  car:c=>`<path d="M8 64V50l12-4 10-16h34l14 16 14 4v14z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/><path d="M34 35h11v11H27zM50 35h12l9 11H50z" fill="#dff1ff"/><circle cx="28" cy="66" r="10" fill="${K}"/><circle cx="72" cy="66" r="10" fill="${K}"/><circle cx="28" cy="66" r="4" fill="#ccc"/><circle cx="72" cy="66" r="4" fill="#ccc"/>`,
  sun:c=>`<g stroke="${c}" stroke-width="7" stroke-linecap="round">${[0,45,90,135,180,225,270,315].map(d=>`<line x1="50" y1="12" x2="50" y2="22" transform="rotate(${d} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="22" fill="${c}"/>`,
  house:c=>`<rect x="20" y="44" width="60" height="44" fill="${c}" opacity=".7"/><polygon points="50,12 92,46 8,46" fill="${c}"/><rect x="43" y="62" width="14" height="26" rx="3" fill="#fff"/><rect x="26" y="54" width="12" height="12" fill="#dff1ff"/>`,
  flower:c=>`<path d="M50 50v40" stroke="#2a9d5c" stroke-width="6"/><path d="M50 76q14-14 24-6-10 12-24 6z" fill="#2a9d5c"/>${[0,72,144,216,288].map(d=>`<circle cx="50" cy="22" r="13" fill="${c}" transform="rotate(${d} 50 38)"/>`).join('')}<circle cx="50" cy="38" r="10" fill="${c==='#f4c20d'?'#f77f00':'#ffd166'}"/>`
};
Object.assign(TH,{
  dog:c=>`<ellipse cx="22" cy="46" rx="10" ry="21" fill="${c}" transform="rotate(18 22 46)"/><ellipse cx="78" cy="46" rx="10" ry="21" fill="${c}" transform="rotate(-18 78 46)"/><ellipse cx="22" cy="46" rx="10" ry="21" fill="#000" opacity=".22" transform="rotate(18 22 46)"/><ellipse cx="78" cy="46" rx="10" ry="21" fill="#000" opacity=".22" transform="rotate(-18 78 46)"/><ellipse cx="50" cy="52" rx="28" ry="30" fill="${c}"/><ellipse cx="50" cy="68" rx="15" ry="11" fill="#fff" opacity=".85"/><ellipse cx="50" cy="62" rx="6" ry="4.5" fill="${K}"/><circle cx="40" cy="46" r="4" fill="${K}"/><circle cx="60" cy="46" r="4" fill="${K}"/><path d="M44 72q6 5 12 0" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  cat:c=>`<polygon points="22,44 26,10 48,30" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/><polygon points="78,44 74,10 52,30" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="56" r="31" fill="${c}"/><circle cx="39" cy="50" r="4" fill="${K}"/><circle cx="61" cy="50" r="4" fill="${K}"/><polygon points="46,60 54,60 50,65" fill="#ff8fa3"/><path d="M50 65q-4 6-9 3M50 65q4 6 9 3M14 58l20 3M14 68l20-2M86 58l-20 3M86 68l-20-2" stroke="${K}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  shoe:c=>`<path d="M10 72V44q0-6 6-6h20l10 12h18q24 4 28 20v2z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><rect x="8" y="72" width="86" height="11" rx="5" fill="#e4e8ee" stroke="#9aa8b8" stroke-width="2"/><path d="M38 46l8 4M42 41l8 4M46 52l8 3" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`,
  banana:c=>`<path d="M16 26q6 54 64 48q8-2 6-10-44 4-56-42-8-6-14 4z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><path d="M14 22l6-6 4 6" fill="#6b4423"/><path d="M82 66l6 6" stroke="#6b4423" stroke-width="5" stroke-linecap="round"/>`,
  bus:c=>`<rect x="10" y="20" width="80" height="56" rx="10" fill="${c}"/><rect x="16" y="28" width="20" height="18" rx="3" fill="#dff1ff"/><rect x="40" y="28" width="20" height="18" rx="3" fill="#dff1ff"/><rect x="64" y="28" width="20" height="18" rx="3" fill="#dff1ff"/><rect x="10" y="56" width="80" height="5" fill="#fff" opacity=".7"/><circle cx="28" cy="78" r="9" fill="${K}"/><circle cx="72" cy="78" r="9" fill="${K}"/><circle cx="28" cy="78" r="3.5" fill="#ccc"/><circle cx="72" cy="78" r="3.5" fill="#ccc"/>`,
  bed:c=>`<rect x="8" y="30" width="12" height="54" rx="4" fill="${c}"/><rect x="80" y="48" width="12" height="36" rx="4" fill="${c}"/><rect x="8" y="58" width="84" height="16" rx="3" fill="${c}"/><ellipse cx="32" cy="52" rx="11" ry="7" fill="#fff"/><path d="M44 46h40q4 0 4 4v8H44z" fill="${c}"/><path d="M44 46h40q4 0 4 4v8H44z" fill="#fff" opacity=".45"/>`,
  book:c=>`<path d="M50 28q-18-10-42-6v52q24-4 42 6z" fill="${c}"/><path d="M50 28q18-10 42-6v52q-24-4-42 6z" fill="${c}"/><path d="M50 28q18-10 42-6v52q-24-4-42 6z" fill="#fff" opacity=".25"/><path d="M18 36q14-2 24 3M18 46q14-2 24 3M18 56q14-2 24 3M58 39q10-5 24-3M58 49q10-5 24-3M58 59q10-5 24-3" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  hat:c=>`<ellipse cx="50" cy="76" rx="42" ry="9" fill="${c}"/><rect x="28" y="24" width="44" height="54" rx="6" fill="${c}"/><rect x="28" y="60" width="44" height="9" fill="#000" opacity=".3"/>`
});

const TK=Object.keys(TH);
const T={
m1:["What changed?","¿Qué cambió?"],m2:["Finish the pattern","Completa el patrón"],m3:["Draw the line","Une con una línea"],
s1:["Look","Mira"],s2:["Find","Busca"],s3:["Say","Di"],
look:["Look at every picture. Then tap “I’m ready”.","Mira todas las imágenes. Luego toca “Estoy listo”."],ready:["I’m ready","Estoy listo"],
eyes:["Close your eyes…","Cierra los ojos…"],eyesV:["Close your eyes","Cierra los ojos"],what:["What changed? Tap it.","¿Qué cambió? Tócalo."],whatV:["What changed?","¿Qué cambió?"],
notThat:["Not that one. Look again.","Ese no. Mira otra vez."],next:["What comes next?","¿Qué sigue?"],yes:["Yes!","¡Sí!"],tryOther:["Try another one.","Prueba otro."],
line:["Tap one. Then tap its match.","Toca uno. Luego toca su pareja."],lineH:["Tap one. Then find the same kind.","Toca uno. Luego busca uno del mismo tipo."],
left:["Tap one on the left first.","Primero toca uno de la izquierda."],notSame:["Not the same. Try again.","No son iguales. Prueba otra vez."],all:["All matched!","¡Todos unidos!"],
sayW:["Say it with me","Dilo conmigo"],hear:["Hear it","Escúchalo"],said:["I said it!","¡Lo dije!"],nxt:["Next","Siguiente"],plus:["+1 star","+1 estrella"],
star:["star","estrella"],stars:["stars","estrellas"],
needPh:["Add at least 3 photo tiles in Talk to play with your own pictures.","Agrega al menos 3 fotos en Hablar para jugar con tus propias imágenes."],
found:[["You found it!","Good looking!","Sharp eyes!"],["¡Lo encontraste!","¡Bien visto!","¡Qué buena vista!"]],
praise:[["Great talking!","Nice words!","I heard you!","Good job saying it!","Wonderful talking!"],["¡Muy bien dicho!","¡Qué buenas palabras!","¡Te escuché!","¡Excelente!","¡Bien hecho!"]],
};
const t=k=>T[k][es()?1:0];
const ES={circle:["círculo","m"],square:["cuadrado","m"],triangle:["triángulo","m"],star:["estrella","f"],heart:["corazón","m"],diamond:["rombo","m"],apple:["manzana","f"],ball:["pelota","f"],cup:["taza","f"],fish:["pez","m"],car:["carro","m"],sun:["sol","m"],house:["casa","f"],flower:["flor","f"],dog:["perro","m"],cat:["gato","m"],shoe:["zapato","m"],banana:["plátano","m"],bus:["autobús","m"],bed:["cama","f"],book:["libro","m"],hat:["sombrero","m"]};
const CE={red:["rojo","roja"],blue:["azul","azul"],yellow:["amarillo","amarilla"],green:["verde","verde"],purple:["morado","morada"],orange:["naranja","naranja"]};
let PH=[];
const photos=()=>load("tiles",[]).filter(x=>isPhoto(x.e)).map((x,i)=>({id:"t"+i,n:x.w,src:x.e}));
const ph=it=>PH.find(x=>x.id===it.p);
const N=it=>it.p?((ph(it)||{}).n||"?"):es()?ES[it.s][0]:it.s;
const F=it=>!it.p&&es()&&ES[it.s][1]==="f";
const C=it=>es()?CE[it.c][F(it)?1:0]:it.c;
const both=it=>it.p?N(it):es()?`${N(it)} ${C(it)}`:`${it.c} ${it.s}`;
const def=it=>es()?(F(it)?"la":"el"):"the";
const ind=it=>es()?(F(it)?"una":"un"):(/^[aeiou]/.test(it.s)?"an":"a");
function W(ty,it,old){
 const n=N(it),Pp=!!it.p,Cn=cap(n);
 if(!es()){
  if(ty==="color")return [cap(it.c),both(it),`The ${it.s} changed to ${it.c}.`];
  if(ty==="gone")return Pp?["Gone",`${Cn} gone`,`${Cn} is gone.`]:["Gone",`${Cn} gone`,`The ${n} is gone.`];
  if(ty==="shape")return [Cn,both(it),`The ${old.s} turned into ${ind(it)} ${n}.`];
  if(ty==="sad")return ["Sad",`Sad ${n}`,`The ${n} looks sad now.`];
  if(ty==="sleep")return ["Sleepy",`Sleepy ${n}`,`The ${n} closed its eyes.`];
  if(ty==="size")return Pp?["Small",`Small ${n}`,`${Cn} got smaller.`]:["Small",`Small ${n}`,`The ${n} got smaller.`];
  return Pp?["Turned",`${Cn} turned`,`${Cn} turned around.`]:["Turned",`${Cn} turned`,`The ${n} turned around.`]}
 const f=F(it),D=cap(def(it));
 if(ty==="color")return [cap(C(it)),cap(both(it)),`${D} ${n} ahora es ${C(it)}.`];
 if(ty==="gone")return Pp?["Desapareció",`${Cn} desapareció`,`${Cn} ya no está.`]:["Desapareció",`${Cn} desapareció`,`${D} ${n} ya no está.`];
 if(ty==="shape")return [Cn,cap(both(it)),`${cap(def(old))} ${N(old)} se convirtió en ${ind(it)} ${n}.`];
 if(ty==="sad")return ["Triste",`${Cn} triste`,`${D} ${n} está triste.`];
 if(ty==="sleep"){const d=f?"dormida":"dormido";return [cap(d),`${Cn} ${d}`,`${D} ${n} cerró los ojos.`]}
 if(ty==="size"){if(Pp)return ["Encogió",`${Cn} encogió`,`${Cn} se encogió.`];const p=f?"pequeña":"pequeño";return [cap(p),`${Cn} ${p}`,`${D} ${n} se hizo más ${p}.`]}
 return Pp?["Giró",`${Cn} giró`,`${Cn} dio la vuelta.`]:["Giró",`${Cn} giró`,`${D} ${n} dio la vuelta.`]}

/* pictures */
const starPts=Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,r=i%2?19:43;return (50+r*Math.cos(a)).toFixed(1)+","+(54+r*Math.sin(a)).toFixed(1)}).join(" ");
const SHP={circle:'<circle cx="50" cy="50" r="38"/>',square:'<rect x="14" y="14" width="72" height="72" rx="14"/>',triangle:'<polygon points="50,14 88,84 12,84"/>',star:'<polygon points="'+starPts+'"/>',heart:'<path d="M50 86C14 60 8 34 26 22c11-7 21-2 24 8 3-10 13-15 24-8 18 12 12 38-24 64z"/>',diamond:'<polygon points="50,8 90,50 50,92 10,50"/>'};
const FY={circle:46,square:46,triangle:62,star:52,heart:42,diamond:48},FW={circle:10,square:11,triangle:8,star:6,heart:10,diamond:9};
function face(it){const y=FY[it.s],w=FW[it.s];
 const eyes=it.f==="sleep"?`<path d="M${50-w-4} ${y}q4 4 8 0M${50+w-4} ${y}q4 4 8 0" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>`:`<circle cx="${50-w}" cy="${y}" r="3.8" fill="${K}"/><circle cx="${50+w}" cy="${y}" r="3.8" fill="${K}"/>`;
 const m=it.f==="sad"?`M${50-w+1} ${y+14}q${w-1} -8 ${2*w-2} 0`:`M${50-w+1} ${y+8}q${w-1} 8 ${2*w-2} 0`;
 return eyes+`<path d="${m}" stroke="${K}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`}
let uid=0;
function spr(it){let inner;
 if(it.p){const p=ph(it),id="gcp"+(++uid);inner=p?`<defs><clipPath id="${id}"><rect x="4" y="4" width="92" height="92" rx="18"/></clipPath></defs><image href="${esc(p.src)}" x="4" y="4" width="92" height="92" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`:""}
 else{const c=CO[it.c];inner=TH[it.s]?TH[it.s](c):`<g fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round">${SHP[it.s]}</g>${face(it)}`}
 return `<svg viewBox="0 0 100 100" role="img" aria-label="${esc(both(it))}" style="transform:rotate(${it.r||0}deg) scale(${it.sz||1})">${inner}</svg>`}
const key=it=>it.p?"p"+it.p:it.s+"|"+it.c;
const pool=()=>P.set==="shapes"?SH:P.set==="photos"?PH.map(p=>p.id):TK;
const mk=(k,c)=>P.set==="photos"?{p:k,s:"photo",c}:{s:k,c};
const locked=()=>!isFull();
const calm=()=>P.calm||reduced();
const sayG=x=>{if(P.voice)speak(x)};
const today=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;

const stage=$("g-stage"),msg=$("g-msg"),cur=$("g-cur"),talk=$("g-talk"),board=$("g-board");
const setMsg=x=>{msg.textContent=x};
const steps=n=>document.querySelectorAll("#g-steps li").forEach((li,i)=>li.classList.toggle("on",i===n));
function head(){
 const n=P.stars,s='<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="'+starPts+'" fill="#ffd166" stroke="#e0a800" stroke-width="4" stroke-linejoin="round"/></svg>';
 $("g-stars").innerHTML=s+`<span>${n} ${n===1?t("star"):t("stars")}</span>`;
 $("g-modes").innerHTML=[["spot","m1","🔍"],["pat","m2","⭐"],["line","m3","➡️"]].map(([v,k,e])=>`<button class="tab" role="tab" aria-selected="${P.mode===v}" data-gm="${v}"><span aria-hidden="true">${pic(e)}</span>${esc(t(k))}</button>`).join("");
 document.querySelectorAll("#g-steps b").forEach((b,i)=>b.textContent=t("s"+(i+1)));
 board.classList.toggle("calm",calm())}

/* What changed? */
const spot={};
function newSpot(){const Pl=pool(),n=Math.min([3,5,6][P.lvl],Pl.length),co=shuf(CN);
 spot.items=shuf(Pl).slice(0,n).map((k,i)=>({...mk(k,co[i]),sz:1,r:0,f:"smile"}));spot.phase="look";spot.miss=0;spot.target=-1;renderSpot()}
function changeSpot(){
 const TY={shapes:[["color","gone"],["color","shape","face","gone"],["size","turn","face"]],things:[["color","gone"],["color","shape","gone"],["size","turn","gone"]],photos:[["gone"],["gone","size"],["size","turn","gone"]]};
 let ty=pick(TY[P.set][P.lvl]);const its=spot.items;let ix=its.map((_,i)=>i);
 if(ty==="turn")ix=ix.filter(i=>!["circle","sun"].includes(its[i].s));
 const i=pick(ix),it=its[i],old={...it};spot.show=it;
 if(ty==="color"){const used=its.map(x=>x.c);it.c=pick(CN.filter(c=>!used.includes(c)))}
 else if(ty==="gone"){it.gone=true;spot.show=old}
 else if(ty==="shape"){const used=its.map(x=>x.s);it.s=pick(pool().filter(s=>!used.includes(s)))}
 else if(ty==="face"){ty=pick(["sad","sleep"]);it.f=ty}
 else if(ty==="size")it.sz=.62;
 else it.r=(it.s==="triangle"||it.s==="heart")?180:45;
 spot.target=i;spot.words=W(ty,it,old)}
function renderSpot(){const look=spot.phase==="look";
 stage.innerHTML=`<div class="ggrid">${spot.items.map((it,i)=>`<button class="pt" data-ga="spot" data-i="${i}">${it.gone?'<span class="ggone"></span>':spr(it)}</button>`).join("")}</div>`+(look?`<button class="tbtn pri go gready" data-ga="ready">${esc(t("ready"))}</button>`:"");
 setMsg(look?t("look"):t("what"));steps(look?0:1)}

/* Finish the pattern */
const pat={};
function newPat(){const lv=P.lvl,Pl=pool(),photo=P.set==="photos";
 const f=pick([["AB"],["AAB","ABB","AB"],["ABC","AABB","ABB"]][lv]),k=new Set(f).size;let u;
 if(photo)u=shuf(Pl).slice(0,k).map(id=>mk(id,"red"));
 else if(lv===0){const s=pick(Pl);u=shuf(CN).slice(0,k).map(c=>mk(s,c))}
 else if(lv===1){const c=pick(CN);u=shuf(Pl).slice(0,k).map(s=>mk(s,c))}
 else{const cs=shuf(CN);u=shuf(Pl).slice(0,k).map((s,i)=>mk(s,cs[i]))}
 const len=[5,7,8][lv],seq=[];for(let i=0;i<=len;i++)seq.push(u["ABC".indexOf(f[i%f.length])]);
 pat.shown=seq.slice(0,len);pat.ans=seq[len];pat.solved=false;
 const ch=[pat.ans],has=x=>ch.some(y=>key(y)===key(x));shuf(u).forEach(x=>{if(ch.length<3&&!has(x))ch.push(x)});
 let g=0;while(ch.length<3&&g++<200){const x=photo?mk(pick(Pl),"red"):lv===0?mk(pat.ans.s,pick(CN)):lv===1?mk(pick(Pl),pat.ans.c):mk(pick(Pl),pick(CN));if(!has(x))ch.push(x)}
 pat.ch=shuf(ch);
 const name=x=>photo||lv===1?N(x):lv===0?C(x):both(x),last=pat.shown[len-1];
 pat.words=[cap(name(pat.ans)),`${cap(name(last))}, ${name(pat.ans)}!`,cap(pat.shown.slice(-3).concat(pat.ans).map(name).join(", "))+"!"];renderPat()}
function renderPat(){stage.innerHTML=`<div class="grow">${pat.shown.map(it=>`<span class="gpi">${spr(it)}</span>`).join("")}<span class="gpi gslot">${pat.solved?spr(pat.ans):"?"}</span></div><div class="gchoices">${pat.ch.map((it,i)=>`<button class="pt" data-ga="pat" data-i="${i}">${spr(it)}</button>`).join("")}</div>`;
 setMsg(pat.solved?t("yes"):t("next"));steps(1)}

/* Draw the line */
const ln={};
function newLine(){const Pl=pool(),n=Math.min([3,4,5][P.lvl],Pl.length),cs=shuf(CN),odd=P.lvl===2&&P.set!=="photos";
 ln.L=shuf(Pl).slice(0,n).map((k,i)=>mk(k,cs[i]));ln.R=shuf(ln.L.map((it,i)=>({...it,c:odd?pick(CN.filter(c=>c!==it.c)):it.c,k:i})));
 ln.sel=-1;ln.done=new Set();ln.lines=[];ln.odd=odd;renderLine();setMsg(odd?t("lineH"):t("line"))}
function renderLine(){stage.innerHTML=`<div class="glb"><svg class="gln" aria-hidden="true"></svg><div class="gcol">${ln.L.map((it,i)=>`<button class="pt${ln.done.has(i)?" ok":""}${ln.sel===i?" sel":""}" data-ga="L" data-i="${i}">${spr(it)}</button>`).join("")}</div><div class="gcol">${ln.R.map((it,j)=>`<button class="pt${ln.done.has(it.k)?" ok":""}" data-ga="R" data-i="${j}">${spr(it)}</button>`).join("")}</div></div>`;steps(1);drawLines()}
function drawLines(){const lb=stage.querySelector(".glb");if(!lb)return;const svg=lb.querySelector(".gln"),box=lb.getBoundingClientRect(),cols=lb.querySelectorAll(".gcol");
 svg.setAttribute("viewBox",`0 0 ${box.width} ${box.height}`);
 svg.innerHTML=ln.lines.map(([i,j])=>{const a=cols[0].children[i].getBoundingClientRect(),b=cols[1].children[j].getBoundingClientRect();
  const x1=a.right-box.left,y1=a.top+a.height/2-box.top,x2=b.left-box.left,y2=b.top+b.height/2-box.top;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--accent)" stroke-width="7" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="7" fill="var(--accent)"/><circle cx="${x2}" cy="${y2}" r="7" fill="var(--accent)"/>`}).join("")}
const gro=new ResizeObserver(()=>{if(P.mode==="line")drawLines()});gro.observe(stage);

/* talk card */
function openTalk(it,words){const x=words[P.talk];
 talk.innerHTML=`<div class="gtk-spr">${spr(it)}</div><p class="gtk-lab">${esc(t("sayW"))}</p><p class="gtk-say">${x.split(" ").map(w=>`<span>${esc(w)}</span>`).join("")}</p><div class="btns gtk-btn"><button class="tbtn" data-ga="hear">${esc(t("hear"))}</button><button class="tbtn pri" data-ga="said">${esc(t("said"))}</button><button class="tbtn" data-ga="next">${esc(t("nxt"))}</button></div>`;
 talk.dataset.say=x;talk.hidden=false;steps(2);sayG(x)}
function lineW(m,odd){const n=N(m),Cn=cap(n);
 if(m.p)return es()?[Cn,`${Cn} otra vez`,`¡Encontré a ${Cn} otra vez!`]:[Cn,`${Cn} again`,`I found ${Cn} again!`];
 if(es()){const f=F(m);return odd?[Cn,`${f?"Otra":"Otro"} ${n}`,`Encontré ${f?"otra":"otro"} ${n}.`]:[Cn,`${f?"Misma":"Mismo"} ${n}`,`Encontré ${f?"la misma":"el mismo"} ${n}.`]}
 return odd?[Cn,`Another ${n}`,`I found another ${n}!`]:[Cn,`Same ${n}`,`I found the same ${n}!`]}
const wig=b=>{if(!calm())flash(b,"gno")};
function newRound(){talk.hidden=true;cur.hidden=true;PH=photos();
 if(P.set==="photos"&&(PH.length<3||locked())){stage.innerHTML=`<p class="gneed">${esc(t("needPh"))}</p>`;setMsg("");steps(-1);return}
 if(P.lvl===2&&locked())P.lvl=1;
 if(P.mode==="pat")newPat();else if(P.mode==="line")newLine();else newSpot()}
function render(){if(!["spot","pat","line"].includes(P.mode))P.mode="spot";head();newRound()}

$("v-play").addEventListener("click",ev=>{
 const m=ev.target.closest("[data-gm]");if(m){P.mode=m.dataset.gm;saveP();render();return}
 const b=ev.target.closest("[data-ga]");if(!b)return;const a=b.dataset.ga,i=+b.dataset.i;
 if(["spot","pat","L","R"].includes(a)&&!accept(ev,b))return;
 if(a==="ready"){
  if(calm()){cur.innerHTML="";cur.hidden=false;setTimeout(()=>{changeSpot();spot.phase="find";renderSpot();cur.hidden=true},700);return}
  cur.innerHTML=`${spr({s:"circle",c:"blue",f:"sleep"})}<span>${esc(t("eyes"))}</span>`;cur.hidden=false;sayG(t("eyesV"));
  setTimeout(()=>{changeSpot();spot.phase="find";renderSpot();cur.hidden=true;sayG(t("whatV"))},1600)}
 else if(a==="spot"){if(spot.phase!=="find")return;
  if(i===spot.target){spot.phase="done";b.classList.add("ok");setMsg(pick(t("found")));setTimeout(()=>openTalk(spot.show,spot.words),650)}
  else{spot.miss++;wig(b);setMsg(t("notThat"));if(spot.miss>=2)stage.querySelectorAll(".pt")[spot.target].classList.add("hint")}}
 else if(a==="pat"){if(pat.solved)return;
  if(key(pat.ch[i])===key(pat.ans)){pat.solved=true;renderPat();setTimeout(()=>openTalk(pat.ans,pat.words),650)}else{wig(b);setMsg(t("tryOther"))}}
 else if(a==="L"){if(ln.done.has(i))return;ln.sel=i;renderLine()}
 else if(a==="R"){const it=ln.R[i];if(ln.done.has(it.k))return;
  if(ln.sel<0){wig(b);setMsg(t("left"));return}
  if(it.k===ln.sel){ln.done.add(ln.sel);ln.lines.push([ln.sel,i]);const m2=ln.L[ln.sel];ln.sel=-1;renderLine();
   if(ln.done.size===ln.L.length){setMsg(t("all"));setTimeout(()=>openTalk(m2,lineW(m2,ln.odd)),700)}else{setMsg(cap(N(m2))+"!");sayG(N(m2))}}
  else{wig(b);setMsg(t("notSame"))}}
 else if(a==="hear")speak(talk.dataset.say);
 else if(a==="said"){P.stars++;saveP();log.push({d:today(),w:talk.dataset.say});if(log.length>1000)log=log.slice(-1000);store.set("playlog",log);
  head();b.disabled=true;b.textContent=t("plus");if(!calm()){sayG(pick(t("praise")));confetti()}setTimeout(newRound,1300)}
 else if(a==="next")newRound()});

/* parent settings for the game (press and hold ⚙︎) */
let clearArm=false;
function progData(){const td=today(),days=[];
 for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push({k:today(d),l:d.toLocaleDateString(es()?"es":"en",{weekday:"short"}),n:0})}
 log.forEach(e=>{const d=days.find(x=>x.k===e.d);if(d)d.n++});const cnt={};log.forEach(e=>{cnt[e.w]=(cnt[e.w]||0)+1});
 return{td:log.filter(e=>e.d===td).length,wk:days.reduce((s,d)=>s+d.n,0),days,top:Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,12)}}
const seg=(g,opts,cur)=>`<div class="btns gseg" data-g="${g}">${opts.map(([v,l,lk])=>`<button class="tbtn" data-v="${v}" aria-pressed="${String(v)===String(cur)}"${lk?' data-lk="1"':""}>${lk?"🔒 ":""}${esc(l)}</button>`).join("")}</div>`;
function settings(){
 const n=photos().length,p=progData(),mx=Math.max(1,...p.days.map(d=>d.n)),lk=locked();
 card.innerHTML=`<h2>Look, find, say</h2>
 <h3>Pictures</h3>${seg("set",[["things","Things"],["shapes","Shapes"],["photos","My photos",lk]],P.set)}
 <p class="note">My photos uses the photo tiles you added in Talk (${n} so far, at least 3 needed). Add more in Parent ⚙︎ → Edit tiles &amp; routines → + Add tile → Take photo or Choose photo.</p>
 <h3>Level</h3>${seg("lvl",[[0,"Easy"],[1,"Medium"],[2,"Hard",lk]],P.lvl)}
 <h3>Talk level</h3>${seg("talk",[[0,"1 word"],[1,"2 words"],[2,"Sentence"]],P.talk)}
 <p class="note">What the talk card asks your child to say after each win. Start with 1 word and move up when it gets easy.</p>
 <h3>Sound and movement</h3>
 <div class="row"><label><input type="checkbox" id="g-voice" ${P.voice?"checked":""}>Read words out loud</label></div>
 <div class="row"><label><input type="checkbox" id="g-calm" ${P.calm?"checked":""}>Calm mode</label></div>
 <p class="note" style="margin-top:-8px">For kids who get overwhelmed: pictures stop shaking and pulsing, and the “Close your eyes” voice, spoken praise and confetti turn off. The talk card still reads its words.</p>
 <h3>Progress</h3>${lk?`<p class="note" style="margin:0 0 8px">Progress is part of Brightboard Full.</p><div class="btns"><button class="tbtn" id="g-up">🔒 See progress</button></div>`:`
 <div class="gkpi"><div><b>${p.td}</b><span>Today</span></div><div><b>${p.wk}</b><span>Last 7 days</span></div><div><b>${P.stars}</b><span>All time</span></div></div>
 <div class="gbars">${p.days.map(d=>`<div class="gbar"><span>${esc(d.l)}</span><i style="width:${d.n/mx*100}%"></i><em>${d.n}</em></div>`).join("")}</div>
 ${p.top.length?`<div class="gwords">${p.top.map(([w,c])=>`<span>${esc(w)} <small>×${c}</small></span>`).join("")}</div>`:'<p class="note">No words yet. Tap “I said it!” after a round.</p>'}
 <div class="btns"><button class="tbtn" id="g-copy">Copy summary</button><button class="tbtn" id="g-clear">${clearArm?"Tap again to clear":"Clear progress"}</button></div>
 <p class="note">Copy the summary to send to a teacher or therapist. Progress stays on this device.</p>`}
 <div class="btns" style="margin-top:18px"><button class="tbtn pri" id="g-close">Done</button></div>`;
 sheet.classList.add("on");
 $("g-voice").onchange=e=>{P.voice=e.target.checked;saveP()};
 $("g-calm").onchange=e=>{P.calm=e.target.checked;saveP();render()};
 $("g-close").onclick=()=>{clearArm=false;close();render()};
 if($("g-up"))$("g-up").onclick=()=>DEMO?toast("Progress is in the full app"):openUpgrade("Progress is part of Brightboard Full");
 if($("g-copy"))$("g-copy").onclick=async e=>{const q=progData(),b=e.target;
  const txt=`Look, find, say: progress\nToday: ${q.td}\nLast 7 days: ${q.wk}\nAll time: ${P.stars}\nWords said most: ${q.top.map(([w,c])=>`${w} (${c})`).join(", ")}`;
  let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(err){}b.textContent=ok?"Copied ✓":"Couldn't copy"};
 if($("g-clear"))$("g-clear").onclick=()=>{if(!clearArm){clearArm=true;settings();return}clearArm=false;log=[];P.stars=0;store.set("playlog",log);saveP();head();settings()}}
card.addEventListener("click",e=>{const b=e.target.closest(".gseg [data-v]");if(!b)return;
 if(b.dataset.lk){DEMO?toast("That's in the full app"):openUpgrade("Hard level and My photos come with Brightboard Full");return}
 const g=b.closest(".gseg").dataset.g;P[g]=g==="set"?b.dataset.v:+b.dataset.v;saveP();settings();render()});
return{render,settings};
})();

/* ---------- routing ---------- */
let view="talk";
function go(v){location.hash=v}
function route(){if(location.hash==="#unlock"){history.replaceState(null,"","#talk");setTimeout(()=>{if(CFG.paywall&&!isFull()){if(CFG.freeVersion===false){const c=$("l-code");if(c)c.focus()}else openUpgrade("Unlock Brightboard Full")}else openSettings()},50)}const h=location.hash.slice(1);const VIEWS=["talk","day","ft","timer","calm","play"];view=VIEWS.includes(h)?h:store.get("view","talk");if(!VIEWS.includes(view))view="talk";store.set("view",view);if(view!=="calm")Calm.stop();
 document.querySelectorAll(".view").forEach(s=>s.classList.toggle("on",s.id==="v-"+view));
 document.querySelectorAll(".nav a").forEach(a=>{if(a.dataset.v===view)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 window.scrollTo(0,0)}
function renderLock(){if(DEMO){$("demobar").hidden=false;$("demoprice").textContent=(window.BB_CONFIG||{}).price||"$9.99"}const locked=!DEMO&&CFG.paywall&&CFG.freeVersion===false&&!isFull();const L=$("lock");L.hidden=!locked;document.querySelector(".nav").style.display=locked?"none":"";
 if(!locked)return;$("lprice").textContent=CFG.price;
 $("lbuy").innerHTML=CFG.buyUrl?`<a class="buy" href="${esc(CFG.buyUrl)}" target="_blank" rel="noopener">Buy Brightboard · ${esc(CFG.price)}</a>`:'<div class="soon">Purchasing opens very soon.</div>'}
$("l-go").addEventListener("click",async()=>{const g=$("l-go");g.disabled=true;g.textContent="Checking…";const r=await tryUnlock($("l-code").value);g.disabled=false;g.textContent="Unlock";if(r.ok){renderAll();toast("Brightboard unlocked");confetti()}else $("l-msg").innerHTML=`<p class="note" style="color:#c62828">${esc(r.msg)}</p>`});
function renderAll(){renderLock();document.body.classList.toggle("editing",editing);Talk.render();Day.render();FT.render();Calm.render();Timer.render();Play.render()}
addEventListener("hashchange",route);
route();renderAll();recheck();
/* offline support when installed from a real web address */
if("serviceWorker" in navigator&&location.protocol==="https:"){try{navigator.serviceWorker.register("sw.js").catch(()=>{})}catch(e){}}
}
