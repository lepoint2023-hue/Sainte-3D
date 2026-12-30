// Sainte-Ode 3D et Saint-Hubert 3D — livre d'or, histoires des visiteurs et tableau des chasseurs de trésors
// + photos des visiteurs (v6).
// Cloudflare Worker + KV. Liaison KV : SO3D. Secret : ADMIN_TOKEN.
// Les messages arrivent « en attente » et ne sont publiés qu'après validation par l'Office.

const ORIGINS = ['https://lepoint2023-hue.github.io'];
// commune : 'so' (Sainte-Ode, par défaut, messages sans champ) ou 'sh' (Saint-Hubert)
const COMMUNES = { so: 'Sainte-Ode', sh: 'Saint-Hubert' };
const comOf = m => (m && m.commune === 'sh') ? 'sh' : 'so';
const MAX_TXT = 800, MAX_NOM = 60, MAX_LIEU = 40, MAX_PUBLIC = 600;

function cors(req) {
  const o = req.headers.get('Origin') || '';
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0],
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Vary': 'Origin',
  };
}
const json = (req, data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors(req) } });

const clean = (s, n) => String(s || '').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').replace(/<[^>]*>/g, '').trim().slice(0, n);

async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
}
async function getList(env, key) { return JSON.parse((await env.SO3D.get(key)) || '[]'); }
async function putList(env, key, list) { await env.SO3D.put(key, JSON.stringify(list)); }

function isAdmin(req, env) {
  const a = req.headers.get('Authorization') || '';
  return env.ADMIN_TOKEN && a === 'Bearer ' + env.ADMIN_TOKEN;
}

// ---------- alerte sur le téléphone (application gratuite ntfy) ----------
// Variable secrète Cloudflare NTFY_TOPIC = nom du canal (à garder secret). Facultatif : ADMIN_URL.
const ADMIN_URL_DEF = 'https://lepoint2023-hue.github.io/Sainte-3D/livre-dor/admin.html';
async function hmac(env, s) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.ADMIN_TOKEN || ''), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const b = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 16).map(x => x.toString(16).padStart(2, '0')).join('');
}
const fmtMs = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ' h ' : '') + m + ' min'; };
async function notify(req, env, m) {
  if (!env.NTFY_TOPIC || !env.ADMIN_TOKEN) return;
  const base = new URL(req.url).origin, q = a => hmac(env, m.id + ':' + a).then(s => `${base}/quick?id=${m.id}&a=${a}&s=${s}`);
  const pre = comOf(m) === 'sh' ? '[Saint-Hubert] ' : '';
  const title = pre + (m.type === 'record' ? `🏆 Chasseur de trésors : ${m.nom} (${fmtMs(m.ms)})` : m.type === 'histoire' ? `✍️ Histoire · ${m.lieuNom || m.lieu}` : `📖 Livre d'or : ${m.nom}`);
  const body = (m.texte || '(sans message)') + (m.origine ? `\n— ${m.nom}, ${m.origine}` : `\n— ${m.nom}`);
  const hdr = { 'Content-Type': 'application/json' }; if (env.NTFY_TOKEN) hdr.Authorization = 'Bearer ' + env.NTFY_TOKEN;
  const payload = JSON.stringify({
    topic: env.NTFY_TOPIC, title, message: body.slice(0, 900), tags: [comOf(m) === 'sh' ? 'saint-hubert' : 'sainte-ode'], click: env.ADMIN_URL || ADMIN_URL_DEF,
    actions: [
      { action: 'view', label: '✅ Publier', url: await q('approve'), clear: true },
      { action: 'view', label: '❌ Refuser', url: await q('reject'), clear: true },
      { action: 'view', label: 'Ouvrir', url: env.ADMIN_URL || ADMIN_URL_DEF },
    ] });
  // jusqu'à 3 essais ; le résultat du dernier envoi est consultable sur /sante (sans aucune donnée privée)
  let st = 0, info = '';
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch('https://ntfy.sh/', { method: 'POST', headers: hdr, body: payload }); st = r.status; info = st === 200 ? '' : (await r.text()).slice(0, 160); if (r.ok) break; }
    catch (e) { st = -1; info = String(e).slice(0, 160); }
    await new Promise(r => setTimeout(r, 1500 * (i + 1)));
  }
  await env.SO3D.put('ntfy:last', JSON.stringify({ at: new Date().toISOString(), status: st, info })).catch(() => {});
}
async function quick(req, env, url) {
  const id = url.searchParams.get('id') || '', a = url.searchParams.get('a'), s = url.searchParams.get('s') || '';
  if (!['approve', 'reject'].includes(a) || !env.ADMIN_TOKEN || s !== await hmac(env, id + ':' + a)) return new Response('Lien invalide.', { status: 403 });
  const page = t => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Livre d'or</title><body style="font:19px/1.45 system-ui,sans-serif;margin:0;padding:28px 22px;background:#f3f4f1;color:#1d2a1a">${t}<p style="margin-top:28px;font-size:15px"><a href="${env.ADMIN_URL || ADMIN_URL_DEF}" style="color:#2f5d2a">Ouvrir la page de modération</a></p></body>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  let pend = await getList(env, 'pending'), pub = await getList(env, 'public');
  const m = pend.find(x => x.id === id);
  const e = s => String(s || '').replace(/[<&>"]/g, c => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;', '"': '&quot;' }[c]));
  if (!m) return page('<p>✔️ Ce message a déjà été traité.</p>');
  if (req.method !== 'POST') // confirmation (évite les publications par erreur)
    return page(`<p style="font-size:15px;color:#5b6657">${COMMUNES[comOf(m)]} · ${m.type === 'record' ? '🏆 Chasse au trésor' : m.type === 'histoire' ? '✍️ Histoire · ' + e(m.lieuNom || m.lieu) : "📖 Livre d'or"}</p><blockquote style="margin:0 0 18px;padding:12px 14px;background:#fff;border-radius:10px;border:1px solid #dde2d8">${e(m.texte) || '<i>(sans message)</i>'}<br><small>— ${e(m.nom)}${m.origine ? ', ' + e(m.origine) : ''}</small></blockquote><form method="post"><button style="font:600 19px system-ui;padding:14px 22px;border-radius:12px;border:0;color:#fff;background:${a === 'approve' ? '#2f5d2a' : '#8a1f1f'};width:100%">${a === 'approve' ? '✅ Publier ce message' : '❌ Refuser ce message'}</button></form>`);
  pend = pend.filter(x => x.id !== id);
  if (a === 'approve') { pub.unshift(m); pub = pub.slice(0, MAX_PUBLIC); }
  await putList(env, 'pending', pend); await putList(env, 'public', pub);
  return page(a === 'approve' ? '<p style="font-size:24px">✅ Publié</p><p>Le message est visible dans le livre d\'or.</p>' : '<p style="font-size:24px">❌ Refusé</p><p>Le message a été supprimé.</p>');
}


// ---------- photos des visiteurs (version 6) ----------
// Les photos arrivent « en attente » et ne sont visibles qu'après validation. Fichiers dans KV : img:<id> (grande) et th:<id> (vignette).
const MAX_IMG = 1600000, MAX_TH = 90000, MAX_PHOTOS = 3000;
function b64bytes(d, max) {
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(d || '')); if (!m) return null;
  const bin = atob(m[1]); if (bin.length > max || bin.length < 2000) return null;
  const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return (u[0] === 0xFF && u[1] === 0xD8) ? u : null;
}
const pubPhoto = ({ id, commune, lieu, lieuNom, nom, date, w, h }) => ({ id, commune: commune || 'so', lieu, lieuNom, nom, date, w, h });
async function notifyPhoto(req, env, m) {
  if (!env.NTFY_TOPIC || !env.ADMIN_TOKEN) return;
  const base = new URL(req.url).origin, q = a => hmac(env, 'p' + m.id + ':' + a).then(s => `${base}/pquick?id=${m.id}&a=${a}&s=${s}`);
  const th = `${base}/thumb/${m.id}.jpg?s=${await hmac(env, 'p' + m.id + ':voir')}`;
  const hdr = { 'Content-Type': 'application/json' }; if (env.NTFY_TOKEN) hdr.Authorization = 'Bearer ' + env.NTFY_TOKEN;
  const payload = JSON.stringify({ topic: env.NTFY_TOPIC, title: (m.commune === 'sh' ? '[Saint-Hubert] ' : '') + `📷 Photo · ${m.lieuNom || m.lieu}`,
    message: `Envoyée par ${m.nom} · touchez pour voir la photo`, attach: th, filename: 'photo.jpg', tags: [m.commune === 'sh' ? 'saint-hubert' : 'sainte-ode'], click: th.replace('/thumb/', '/photo/'),
    actions: [{ action: 'view', label: '✅ Publier', url: await q('approve'), clear: true }, { action: 'view', label: '❌ Refuser', url: await q('reject'), clear: true }, { action: 'view', label: 'Ouvrir', url: env.ADMIN_URL || ADMIN_URL_DEF }] });
  let st = 0, info = '';
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch('https://ntfy.sh/', { method: 'POST', headers: hdr, body: payload }); st = r.status; info = st === 200 ? '' : (await r.text()).slice(0, 160); if (r.ok) break; }
    catch (e) { st = -1; info = String(e).slice(0, 160); }
    await new Promise(r => setTimeout(r, 1500 * (i + 1)));
  }
  await env.SO3D.put('ntfy:last', JSON.stringify({ at: new Date().toISOString(), status: st, info })).catch(() => {});
}
async function photoAction(env, id, a) {
  let pend = await getList(env, 'photos:pending'), pub = await getList(env, 'photos:public');
  const m = pend.find(x => x.id === id) || (a === 'unpublish' ? pub.find(x => x.id === id) : null); if (!m) return false;
  pend = pend.filter(x => x.id !== id);
  if (a === 'approve') { pub.unshift(m); pub = pub.slice(0, MAX_PHOTOS); }
  else { pub = pub.filter(x => x.id !== id); await env.SO3D.delete('img:' + id); await env.SO3D.delete('th:' + id); }
  await putList(env, 'photos:pending', pend); await putList(env, 'photos:public', pub); return true;
}
async function photoRoutes(req, env, ctx, url, p) {
  if (req.method === 'GET' && p === '/photos') {
    const com = url.searchParams.get('commune') === 'sh' ? 'sh' : 'so', lieu = url.searchParams.get('lieu');
    const list = (await getList(env, 'photos:public')).filter(m => (m.commune || 'so') === com && (!lieu || m.lieu === lieu)).map(pubPhoto);
    return new Response(JSON.stringify(list), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=60', ...cors(req) } });
  }
  if (req.method === 'POST' && p === '/photos') {
    let b; try { b = await req.json(); } catch { return json(req, { error: 'format' }, 400); }
    if (b.site) return json(req, { ok: true });
    if (!b.accord) return json(req, { error: 'accord' }, 400);
    const lieu = clean(b.lieu, MAX_LIEU); if (!lieu) return json(req, { error: 'lieu' }, 400);
    const img = b64bytes(b.img, MAX_IMG), th = b64bytes(b.th, MAX_TH); if (!img || !th) return json(req, { error: 'image' }, 400);
    const ip = req.headers.get('CF-Connecting-IP') || 'x', k = 'rlp:' + await sha(ip + new Date().toISOString().slice(0, 13));
    const n = +(await env.SO3D.get(k) || 0); if (n >= 6) return json(req, { error: 'trop' }, 429);
    await env.SO3D.put(k, String(n + 1), { expirationTtl: 3700 });
    const pend = await getList(env, 'photos:pending'); if (pend.length > 300) return json(req, { error: 'plein' }, 503);
    const m = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), commune: b.commune === 'sh' ? 'sh' : 'so', lieu, lieuNom: clean(b.lieuNom, 120),
      nom: clean(b.nom, MAX_NOM) || 'Anonyme', lang: clean(b.lang, 5), date: new Date().toISOString().slice(0, 10), w: Math.round(+b.w || 0), h: Math.round(+b.h || 0), kb: Math.round(img.length / 1024) };
    await env.SO3D.put('img:' + m.id, img); await env.SO3D.put('th:' + m.id, th);
    pend.push(m); await putList(env, 'photos:pending', pend);
    const job = notifyPhoto(req, env, m); if (ctx && ctx.waitUntil) ctx.waitUntil(job); else await job;
    return json(req, { ok: true });
  }
  const f = /^\/(photo|thumb)\/(p[a-z0-9]+)\.jpg$/.exec(p);
  if (req.method === 'GET' && f) {
    const id = f[2], ok = (await getList(env, 'photos:public')).some(x => x.id === id) || isAdmin(req, env) || (env.ADMIN_TOKEN && url.searchParams.get('s') === await hmac(env, 'p' + id + ':voir'));
    if (!ok) return new Response('Introuvable', { status: 404, headers: cors(req) });
    const data = await env.SO3D.get((f[1] === 'photo' ? 'img:' : 'th:') + id, 'arrayBuffer'); if (!data) return new Response('Introuvable', { status: 404, headers: cors(req) });
    const dl = url.searchParams.get('dl');
    return new Response(data, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400', ...(dl ? { 'Content-Disposition': `attachment; filename="${clean(dl, 80).replace(/[^\w.-]/g, '_')}"` } : {}), ...cors(req) } });
  }
  if (p === '/pquick') {
    const id = url.searchParams.get('id') || '', a = url.searchParams.get('a'), s = url.searchParams.get('s') || '';
    if (!['approve', 'reject'].includes(a) || !env.ADMIN_TOKEN || s !== await hmac(env, 'p' + id + ':' + a)) return new Response('Lien invalide.', { status: 403 });
    const page = t => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Photo</title><body style="font:19px/1.45 system-ui,sans-serif;margin:0;padding:22px;background:#f3f4f1;color:#1d2a1a">${t}</body>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    const m = (await getList(env, 'photos:pending')).find(x => x.id === id);
    if (!m) return page('<p>✔️ Cette photo a déjà été traitée.</p>');
    if (req.method !== 'POST') return page(`<p style="font-size:15px;color:#5b6657">${COMMUNES[m.commune] || ''} · 📷 ${String(m.lieuNom || m.lieu).replace(/[<&>"]/g, '')} · ${String(m.nom).replace(/[<&>"]/g, '')}</p><img src="/photo/${id}.jpg?s=${await hmac(env, 'p' + id + ':voir')}" style="width:100%;border-radius:10px"><form method="post"><button style="margin-top:14px;font:600 19px system-ui;padding:14px;border-radius:12px;border:0;color:#fff;background:${a === 'approve' ? '#2f5d2a' : '#8a1f1f'};width:100%">${a === 'approve' ? '✅ Publier cette photo' : '❌ Refuser cette photo'}</button></form>`);
    await photoAction(env, id, a);
    return page(a === 'approve' ? '<p style="font-size:24px">✅ Publiée</p><p>La photo est visible sur la carte.</p>' : '<p style="font-size:24px">❌ Refusée</p><p>La photo a été supprimée.</p>');
  }
  if (p.startsWith('/admin/p')) {
    if (!isAdmin(req, env)) return json(req, { error: 'auth' }, 401);
    if (req.method === 'GET' && p === '/admin/photos') return json(req, { pending: await getList(env, 'photos:pending'), public: await getList(env, 'photos:public') });
    const b = await req.json().catch(() => ({})), a = { '/admin/papprove': 'approve', '/admin/preject': 'reject', '/admin/punpublish': 'unpublish' }[p];
    if (req.method === 'POST' && a) return json(req, (await photoAction(env, b.id, a)) ? { ok: true } : { error: 'introuvable' }, 200);
  }
  return null;
}


// ---------- alerte « quelqu'un ouvre la carte / le testeur de mots de passe » (v8) ----------
// Pas de donnée personnelle : seulement le site, le type d'appareil, la langue et le site d'où l'on vient.
// Au plus 20 alertes par heure, pour ne pas inonder le téléphone.
async function visite(req, env, ctx) {
  if (!env.NTFY_TOPIC) return json(req, { ok: false });
  let b = {}; try { b = await req.json(); } catch (e) {}
  const h = 'visite:' + new Date().toISOString().slice(0, 13);
  const n = +((await env.SO3D.get(h)) || 0); if (n >= 20) return json(req, { ok: true, limite: true });
  await env.SO3D.put(h, String(n + 1), { expirationTtl: 7200 });
  const promo = b.page === 'promo', carte = b.site === 'carte', via = clean(promo ? b.source : b.via, 60), cf = req.cf || {};
  const lieu = [cf.city, cf.country].filter(Boolean).join(', ');
  const title = promo ? '📣 Quelqu\'un ouvre la page promo NDdigitalconnect' : carte ? '🗺️ Quelqu\'un ouvre la carte 3D Sainte-Ode' : '🔑 Nouvelle visite : testeur de mots de passe';
  const lignes = [
    carte ? '' : 'Mode ' + clean(b.mode, 20),
    b.appareil ? 'Sur ' + clean(b.appareil, 20) + (b.app ? ' (appli installée)' : '') : (b.app ? 'Appli installée' : ''),
    via ? 'Arrivé via ' + via : 'Lien direct (ou lien partagé)',
    b.langue ? 'Langue ' + clean(b.langue, 8) : '',
    lieu ? 'Environ : ' + clean(lieu, 60) : '',
  ].filter(Boolean);
  const hdr = { 'Content-Type': 'application/json' }; if (env.NTFY_TOKEN) hdr.Authorization = 'Bearer ' + env.NTFY_TOKEN;
  const payload = JSON.stringify({ topic: env.NTFY_TOPIC, title, message: lignes.join('\n'), tags: [promo ? 'promo' : carte ? 'carte' : 'mot-de-passe'] });
  ctx.waitUntil(fetch('https://ntfy.sh/', { method: 'POST', headers: hdr, body: payload }).catch(() => {}));
  return json(req, { ok: true });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), p = url.pathname;
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors(req) });

    const ph = await photoRoutes(req, env, ctx, url, p); if (ph) return ph;
    if (req.method === 'POST' && p === '/visite') return visite(req, env, ctx);

    // Messages publiés (lecture publique)
    if (req.method === 'GET' && p === '/messages') {
      const list = await getList(env, 'public');
      const type = url.searchParams.get('type'), lieu = url.searchParams.get('lieu'), com = url.searchParams.get('commune') === 'sh' ? 'sh' : 'so';
      const out = list.filter(m => comOf(m) === com && (!type || m.type === type) && (!lieu || m.lieu === lieu))
        .map(({ id, type, lieu, nom, origine, texte, date, ms, onsite }) => ({ id, type, lieu, nom, origine, texte, date, ...(type === 'record' ? { ms, onsite } : {}) }));
      return json(req, out);
    }

    // Nouveau message (en attente de validation)
    if (req.method === 'POST' && p === '/messages') {
      let b; try { b = await req.json(); } catch { return json(req, { error: 'format' }, 400); }
      if (b.site) return json(req, { ok: true }); // champ piège anti-robots
      const type = b.type === 'histoire' ? 'histoire' : b.type === 'record' ? 'record' : 'livre';
      const texte = clean(b.texte, MAX_TXT), nom = clean(b.nom, MAX_NOM) || 'Anonyme';
      const origine = clean(b.origine, MAX_NOM), lieu = clean(b.lieu, MAX_LIEU), lieuNom = clean(b.lieuNom, 120);
      // chasse au trésor : temps entre 10 minutes et 60 jours, horodatages cohérents
      let ms = 0, onsite = false;
      if (type === 'record') {
        ms = Math.round(+b.ms || 0); onsite = !!b.onsite;
        const steps = Array.isArray(b.steps) ? b.steps.map(Number) : [];
        if (!(ms >= 600000 && ms <= 60 * 86400000)) return json(req, { error: 'temps' }, 400);
        if (steps.length !== 8 || steps.some(x => !(x >= +b.t0 && x <= +b.t1 + 1000))) return json(req, { error: 'etapes' }, 400);
        if (Math.abs((+b.t1 - +b.t0) - ms) > 5000 || +b.t1 > Date.now() + 120000) return json(req, { error: 'temps' }, 400);
        if (nom === 'Anonyme' && !clean(b.nom, MAX_NOM)) return json(req, { error: 'nom' }, 400);
      } else if (texte.length < 1) return json(req, { error: 'court' }, 400);
      if (!b.accord) return json(req, { error: 'accord' }, 400);
      // limite : 5 messages par heure et par connexion (empreinte, pas l'adresse IP en clair)
      const ip = req.headers.get('CF-Connecting-IP') || 'x';
      const k = 'rl:' + await sha(ip + new Date().toISOString().slice(0, 13));
      const n = +(await env.SO3D.get(k) || 0);
      if (n >= 5) return json(req, { error: 'trop' }, 429);
      await env.SO3D.put(k, String(n + 1), { expirationTtl: 3700 });
      const m = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), type, lieu, lieuNom, nom, origine, texte, ...(type === 'record' ? { ms, onsite } : {}),
        ...(b.commune === 'sh' ? { commune: 'sh' } : {}), lang: clean(b.lang, 5), date: new Date().toISOString().slice(0, 10) };
      const pend = await getList(env, 'pending');
      if (pend.length > 500) return json(req, { error: 'plein' }, 503);
      pend.push(m); await putList(env, 'pending', pend);
      const job = notify(req, env, m); if (ctx && ctx.waitUntil) ctx.waitUntil(job); else await job;
      return json(req, { ok: true });
    }

    // État de l'alerte téléphone (diagnostic, sans donnée privée)
    if (req.method === 'GET' && p === '/sante')
      return json(req, { version: 7, alerte: !!env.NTFY_TOPIC, jeton: !!env.NTFY_TOKEN, dernierEnvoi: JSON.parse((await env.SO3D.get('ntfy:last')) || 'null') });

    // Publier / refuser depuis la notification du téléphone (lien signé, valable pour ce seul message)
    if (p === '/quick') return quick(req, env, url);

    // Administration (Office du Tourisme)
    if (p.startsWith('/admin/')) {
      if (!isAdmin(req, env)) return json(req, { error: 'auth' }, 401);
      if (req.method === 'GET' && p === '/admin/list')
        return json(req, { pending: await getList(env, 'pending'), public: await getList(env, 'public') });
      if (req.method === 'POST') {
        const b = await req.json().catch(() => ({}));
        let pend = await getList(env, 'pending'), pub = await getList(env, 'public');
        if (p === '/admin/approve') {
          const m = pend.find(x => x.id === b.id); if (!m) return json(req, { error: 'introuvable' }, 404);
          if (typeof b.texte === 'string') m.texte = clean(b.texte, MAX_TXT);
          pend = pend.filter(x => x.id !== b.id); pub.unshift(m); pub = pub.slice(0, MAX_PUBLIC);
        } else if (p === '/admin/reject') {
          pend = pend.filter(x => x.id !== b.id);
        } else if (p === '/admin/unpublish') {
          pub = pub.filter(x => x.id !== b.id);
        } else return json(req, { error: 'action' }, 404);
        await putList(env, 'pending', pend); await putList(env, 'public', pub);
        return json(req, { ok: true });
      }
    }
    return json(req, { error: 'introuvable' }, 404);
  },
};
