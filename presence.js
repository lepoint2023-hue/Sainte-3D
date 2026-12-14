/* Sainte-Ode 3D — « Promeneurs » : voir les autres utilisateurs de la carte, et se montrer (au choix).
   Les positions passent en direct par ntfy.sh, sans être conservées (Cache: no).
   Partage désactivé par défaut (au choix), position exacte, arrêt automatique après 3 h. */
(function(){
'use strict';
const S=window.SO3D;if(!S||window.PRES)return;
const TOPIC='so3d-promeneurs-7d2f19',URL_='https://ntfy.sh/'+TOPIC,KEY='so3d-pres';
const ICONS=['🎈','🏎️','🚐','🚜','🚲','🛵','🏍️','🚂','🚋','🚌','🚁','✈️','🛸','🚀','⛵','🐉','🦅','🦉','🦆','🐦','🐝','🦋','🦊','🐻','🐴','🦄','🐢','🐌','🧙','🤠'];
const TX={
fr:{t:'Promeneurs',intro:"Voyez qui se balade sur la carte en ce moment, et montrez-vous aux autres si vous le souhaitez.",
  see:'Voir les autres promeneurs',show:'Me montrer aux autres',stop:'Ne plus me montrer',pick:'Choisissez votre icône',
  now:(r,v)=>`👋 En ce moment : ${r} sur place · ${v} en virtuel`,none:'Personne d\'autre pour le moment.',
  on:m=>`Vous êtes visible ${m} jusqu'à`,real:'sur place (position exacte)',virt:'en promenade virtuelle',air:'Passez à pied, à vélo, en montgolfière… ou localisez-vous (📍) pour apparaître sur la carte des autres.',
  leg:'🔴 sur place · 🔵 promeneur virtuel',vis:i=>`Vous êtes visible avec ${i}`,hid:'Vous n\'êtes plus visible',priv:"En vous montrant, les autres utilisateurs voient votre position exacte sur la carte. Rien n'est enregistré : votre icône disparaît dès que vous quittez la carte, et le partage s'arrête tout seul après 3 heures.",close:'Fermer'},
en:{t:'Walkers',intro:'See who is exploring the map right now, and show yourself to others if you wish.',
  see:'Show other walkers',show:'Show me to others',stop:'Stop showing me',pick:'Choose your icon',
  now:(r,v)=>`👋 Right now: ${r} on site · ${v} virtual`,none:'Nobody else at the moment.',
  on:m=>`You are visible ${m} until`,real:'on site (exact position)',virt:'on a virtual walk',air:'Go on foot, by bike, by balloon… or locate yourself (📍) to appear on other people\'s map.',
  leg:'🔴 on site · 🔵 virtual walker',vis:i=>`You are visible as ${i}`,hid:'You are no longer visible',priv:'When you show yourself, other users see your exact position on the map. Nothing is stored: your icon disappears as soon as you leave the map, and sharing stops by itself after 3 hours.',close:'Close'},
nl:{t:'Wandelaars',intro:'Zie wie er nu over de kaart wandelt, en laat jezelf zien als je dat wilt.',
  see:'Andere wandelaars tonen',show:'Mij tonen aan anderen',stop:'Mij niet meer tonen',pick:'Kies je pictogram',
  now:(r,v)=>`👋 Nu: ${r} ter plaatse · ${v} virtueel`,none:'Op dit moment niemand anders.',
  on:m=>`Je bent zichtbaar ${m} tot`,real:'ter plaatse (exacte positie)',virt:'op virtuele wandeling',air:'Ga te voet, met de fiets, de ballon… of lokaliseer jezelf (📍) om op de kaart van anderen te verschijnen.',
  leg:'🔴 ter plaatse · 🔵 virtuele wandelaar',vis:i=>`Je bent zichtbaar als ${i}`,hid:'Je bent niet meer zichtbaar',priv:'Als je jezelf toont, zien andere gebruikers je exacte positie op de kaart. Er wordt niets bewaard: je pictogram verdwijnt zodra je de kaart verlaat, en het delen stopt vanzelf na 3 uur.',close:'Sluiten'},
de:{t:'Wanderer',intro:'Sieh, wer gerade auf der Karte unterwegs ist, und zeig dich anderen, wenn du möchtest.',
  see:'Andere Wanderer anzeigen',show:'Mich anderen zeigen',stop:'Mich nicht mehr zeigen',pick:'Wähle dein Symbol',
  now:(r,v)=>`👋 Gerade: ${r} vor Ort · ${v} virtuell`,none:'Im Moment sonst niemand.',
  on:m=>`Du bist sichtbar ${m} bis`,real:'vor Ort (genaue Position)',virt:'auf virtuellem Spaziergang',air:'Geh zu Fuß, mit dem Rad, im Ballon… oder orte dich (📍), um auf der Karte der anderen zu erscheinen.',
  leg:'🔴 vor Ort · 🔵 virtueller Wanderer',vis:i=>`Du bist sichtbar als ${i}`,hid:'Du bist nicht mehr sichtbar',priv:'Wenn du dich zeigst, sehen andere Nutzer deine genaue Position auf der Karte. Nichts wird gespeichert: Dein Symbol verschwindet, sobald du die Karte verlässt, und das Teilen endet nach 3 Stunden von selbst.',close:'Schließen'}};
const L=()=>TX[S.LANG]||TX.fr;
const ID=Math.random().toString(36).slice(2,10);
let cfg={see:true,share:false,icon:0,until:0};
try{Object.assign(cfg,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
if(cfg.share&&cfg.until<Date.now())cfg.share=false;cfg.see=true;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(cfg));}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- réception ---------- */
const others=new Map();let es=null;
function listen(){if(es||!cfg.see)return;try{es=new EventSource(URL_+'/sse');es.onmessage=ev=>{let j;try{j=JSON.parse(ev.data);}catch(e){return;}if(j.event!=='message')return;let m;try{m=JSON.parse(j.message);}catch(e){return;}take(m);};}catch(e){}}
function unlisten(){if(es){es.close();es=null;}for(const id of [...others.keys()])drop(id);}
function take(m){if(!m||typeof m.i!=='string'||m.i===ID||m.i.length>12)return;
  if(m.g){drop(m.i);return;}
  const x=+m.x,y=+m.y,k=m.k==='r'?'r':'v',e=ICONS[m.e|0]||ICONS[0];if(!isFinite(x)||!isFinite(y)||Math.abs(x)>20000||Math.abs(y)>20000)return;
  let o=others.get(m.i);if(!o){o={k,e,x,y,tx:x,ty:y,alt:0};others.set(m.i,o);}
  if(o.e!==e||o.k!==k){o.e=e;o.k=k;if(o.s){S.scene.remove(o.s);o.s.material.map.dispose();o.s.material.dispose();o.s=null;}}
  o.tx=x;o.ty=y;o.alt=Math.max(0,Math.min(400,+m.a||0));o.t=Date.now();upd();}
function drop(id){const o=others.get(id);if(!o)return;if(o.s){S.scene.remove(o.s);o.s.material.map.dispose();o.s.material.dispose();}others.delete(id);upd();}
const EMF='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
function sprite(o){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  g.beginPath();g.arc(64,64,54,0,7);g.fillStyle='rgba(255,255,255,.92)';g.fill();g.lineWidth=9;g.strokeStyle=o.k==='r'?'#d23f26':'#3a86d8';if(o.k!=='r')g.setLineDash([14,9]);g.stroke();
  g.font=`64px ${EMF}`;g.textAlign='center';g.textBaseline='middle';g.fillText(o.e,64,68);
  const T=S.THREE,sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,opacity:o.k==='r'?1:0.85}));sp.renderOrder=40;S.scene.add(sp);return sp;}

/* ---------- envoi (seulement si l'utilisateur l'a choisi) ---------- */
let last={t:0,x:0,y:0,k:''},pT=0;
function payload(){const me=S.me;
  if(me&&Date.now()-me.t<120000){return {k:'r',x:Math.round(me.x),y:Math.round(me.y),a:0};}
  if(S.mode==='air')return null;const v=S.veh;if(!v)return null;
  return {k:'v',x:Math.round(v.x),y:Math.round(v.y),a:S.mode==='balloon'||S.mode==='fly'?Math.round(Math.max(0,(v.h||0)-S.Y(v.x,v.y))):0};}
function send(m){try{fetch(URL_,{method:'POST',headers:{'Cache':'no','Firebase':'no'},body:JSON.stringify(Object.assign({i:ID},m)),keepalive:true}).catch(()=>{});}catch(e){}}
function tick(){if(!cfg.share)return;if(Date.now()>cfg.until){stopShare(true);return;}
  const p=payload(),now=Date.now();
  if(!p){if(last.k){send({g:1});last={t:now,x:0,y:0,k:''};}return;}
  const moved=Math.hypot(p.x-last.x,p.y-last.y);
  if(p.k!==last.k||now-last.t>40000||(moved>15&&now-last.t>8000)){send({k:p.k,x:p.x,y:p.y,a:p.a,e:cfg.icon});last={t:now,x:p.x,y:p.y,k:p.k};}}
function startShare(i){cfg.icon=i;cfg.share=true;cfg.until=Date.now()+3*3600000;save();last={t:0,x:0,y:0,k:''};tick();draw();}
function stopShare(quiet){if(last.k)send({g:1});cfg.share=false;save();last={t:0,x:0,y:0,k:''};draw();btn();if(!quiet)say(L().hid);}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&cfg.share&&last.k){send({g:1});last={t:0,x:0,y:0,k:''};}});
addEventListener('pagehide',()=>{if(cfg.share&&last.k)send({g:1});});

/* ---------- animation ---------- */
S.hooks.push(dt=>{if((pT+=dt)>2){pT=0;tick();const now=Date.now();for(const [id,o] of others)if(now-o.t>100000)drop(id);}
  if(!others.size)return;const cam=S.camera.position;
  for(const o of others.values()){if(!o.s)o.s=sprite(o);const f=Math.min(1,dt*1.5);o.x+=(o.tx-o.x)*f;o.y+=(o.ty-o.y)*f;
    const gz=S.Y(o.x,o.y),d=Math.hypot(cam.x-o.x,cam.z+o.y,cam.y-gz),sc=Math.max(2.4,Math.min(80,d*0.05));o.s.scale.set(sc,sc,1);o.s.position.set(o.x,gz+o.alt+sc*0.75,-o.y);}});

/* ---------- panneau ---------- */
const css=document.createElement('style');css.textContent=`#pres{position:fixed;right:10px;top:70px;width:min(380px,calc(100% - 20px));max-height:calc(100% - 110px);overflow:auto;z-index:40;display:none}
#pres h2{font:600 21px/1.15 Fraunces,serif;margin:0 0 6px;padding-right:30px}#pres .ico{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:8px 0}#pres .ico button{font-size:26px;line-height:1;padding:7px 0;border:1px solid var(--line);border-radius:10px;background:rgba(255,255,255,.6);cursor:pointer}
#pres .ico button[aria-pressed=true]{border:2px solid #d23f26;background:#fff1ec}#pres .msg{margin:8px 0;padding:7px 10px;border-radius:10px;background:rgba(58,134,216,.12);font-size:14px}#pres .sub{opacity:.75;font-size:12.5px}#pres .acts{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#prest{position:fixed;left:50%;top:84px;transform:translate(-50%,-10px);opacity:0;z-index:60;pointer-events:none;transition:all .3s;font:600 15px system-ui,sans-serif;padding:9px 14px}#prest.on{opacity:1;transform:translate(-50%,0)}`;
document.head.appendChild(css);
const pan=document.createElement('div');pan.id='pres';pan.className='card notr';document.body.appendChild(pan);
function counts(){let r=0,v=0;for(const o of others.values())o.k==='r'?r++:v++;return [r,v];}
function upd(){btn();if(pan.style.display==='block'){const e=pan.querySelector('.cnt');if(e){const [r,v]=counts();e.textContent=r+v?L().now(r,v):L().none;}}}
function btn(){const b=document.getElementById('bPres');if(!b)return;const [r,v]=counts();b.setAttribute('aria-pressed',cfg.share);
  const ic=b.querySelector('.pi');if(ic)ic.textContent=cfg.share?ICONS[cfg.icon]:'👋';const x=b.querySelector('.px');if(x)x.classList.toggle('on',cfg.share);
  const n=b.querySelector('.pn');if(n){n.textContent=r+v;n.classList.toggle('on',r+v>0&&!cfg.share);}}
function say(t){let e=document.getElementById('prest');if(!e){e=document.createElement('div');e.id='prest';e.className='card notr';document.body.appendChild(e);}e.textContent=t;e.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>e.classList.remove('on'),2600);}
function draw(){const T=L(),[r,v]=counts();let h=`<button class="btn x" aria-label="${esc(T.close)}">✕</button><h2>👋 ${esc(T.t)}</h2><p>${esc(T.intro)}</p>`;
  h+=`<p class="msg cnt">${esc(r+v?T.now(r,v):T.none)}</p><p class="sub">${esc(T.leg)}</p>`;
  if(cfg.share){const p=payload(),hh=new Date(cfg.until).toLocaleTimeString('fr-BE',{hour:'2-digit',minute:'2-digit'});
    h+=`<p class="msg">${ICONS[cfg.icon]} ${p?esc(T.on(p.k==='r'?T.real:T.virt))+' '+hh:esc(T.air)}</p><div class="acts"><button class="btn" data-a="stop">✋ ${esc(T.stop)}</button></div>`;}
  h+=`<p style="margin:10px 0 2px"><b>${esc(cfg.share?T.pick:T.show)}</b></p><div class="ico">${ICONS.map((e,i)=>`<button data-i="${i}" aria-pressed="${cfg.share&&cfg.icon===i}">${e}</button>`).join('')}</div>`;
  pan.innerHTML=h;}
pan.addEventListener('click',e=>{if(e.target.closest('.x')){pan.style.display='none';return;}const b=e.target.closest('button');if(!b)return;
  if(b.dataset.i!=null){startShare(+b.dataset.i);btn();pan.style.display='none';say(L().vis(ICONS[cfg.icon]));return;}
  const a=b.dataset.a;if(a==='see'){cfg.see=!cfg.see;save();cfg.see?listen():unlisten();}else if(a==='stop'){stopShare();return;}draw();});
setInterval(()=>{if(pan.style.display==='block'&&cfg.share)draw();},15000);
function open(){draw();pan.style.display='block';}
window.PRES={open,startShare,stopShare,count:counts};
listen();btn();
})();
