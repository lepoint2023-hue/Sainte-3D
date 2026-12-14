// Sainte-Ode 3D — livre d'or, histoires des visiteurs et tableau des chasseurs de trésors
// Cloudflare Worker + KV. Liaison KV : SO3D. Secret : ADMIN_TOKEN.
// Les messages arrivent « en attente » et ne sont publiés qu'après validation par l'Office.

const ORIGINS = ['https://lepoint2023-hue.github.io'];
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
const ADMIN_URL_DEF = 'https://lepoint2023-hue.github.io/sainte-3d/livre-dor/admin.html';
async function hmac(env, s) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.ADMIN_TOKEN || ''), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const b = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 16).map(x => x.toString(16).padStart(2, '0')).join('');
}
const fmtMs = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ' h ' : '') + m + ' min'; };
async function notify(req, env, m) {
  if (!env.NTFY_TOPIC || !env.ADMIN_TOKEN) return;
  const base = new URL(req.url).origin, q = a => hmac(env, m.id + ':' + a).then(s => `${base}/quick?id=${m.id}&a=${a}&s=${s}`);
  const title = m.type === 'record' ? `🏆 Chasseur de trésors : ${m.nom} (${fmtMs(m.ms)})` : m.type === 'histoire' ? `✍️ Histoire · ${m.lieuNom || m.lieu}` : `📖 Livre d'or : ${m.nom}`;
  const body = (m.texte || '(sans message)') + (m.origine ? `\n— ${m.nom}, ${m.origine}` : `\n— ${m.nom}`);
  await fetch('https://ntfy.sh/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
    topic: env.NTFY_TOPIC, title, message: body.slice(0, 900), tags: ['sainte-ode'], click: env.ADMIN_URL || ADMIN_URL_DEF,
    actions: [
      { action: 'http', label: '✅ Publier', url: await q('approve'), method: 'POST', clear: true },
      { action: 'http', label: '❌ Refuser', url: await q('reject'), method: 'POST', clear: true },
      { action: 'view', label: 'Ouvrir', url: env.ADMIN_URL || ADMIN_URL_DEF },
    ] }) }).catch(() => {});
}
async function quick(req, env, url) {
  const id = url.searchParams.get('id') || '', a = url.searchParams.get('a'), s = url.searchParams.get('s') || '';
  if (!['approve', 'reject'].includes(a) || !env.ADMIN_TOKEN || s !== await hmac(env, id + ':' + a)) return new Response('Lien invalide.', { status: 403 });
  const page = t => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:18px system-ui;padding:24px">${t}</body>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  let pend = await getList(env, 'pending'), pub = await getList(env, 'public');
  const m = pend.find(x => x.id === id);
  if (!m) return req.method === 'POST' ? new Response('Déjà traité.') : page('Ce message a déjà été traité.');
  if (req.method !== 'POST') // ouverture dans un navigateur : on demande confirmation (évite les clics involontaires)
    return page(`<p>${a === 'approve' ? 'Publier' : 'Refuser'} ce message de <b>${m.nom.replace(/[<&]/g, '')}</b> ?</p><form method="post"><button style="font:inherit;padding:10px 18px">${a === 'approve' ? '✅ Publier' : '❌ Refuser'}</button></form>`);
  pend = pend.filter(x => x.id !== id);
  if (a === 'approve') { pub.unshift(m); pub = pub.slice(0, MAX_PUBLIC); }
  await putList(env, 'pending', pend); await putList(env, 'public', pub);
  return new Response(a === 'approve' ? 'Publié ✅' : 'Refusé ❌', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), p = url.pathname;
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors(req) });

    // Messages publiés (lecture publique)
    if (req.method === 'GET' && p === '/messages') {
      const list = await getList(env, 'public');
      const type = url.searchParams.get('type'), lieu = url.searchParams.get('lieu');
      const out = list.filter(m => (!type || m.type === type) && (!lieu || m.lieu === lieu))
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
        lang: clean(b.lang, 5), date: new Date().toISOString().slice(0, 10) };
      const pend = await getList(env, 'pending');
      if (pend.length > 500) return json(req, { error: 'plein' }, 503);
      pend.push(m); await putList(env, 'pending', pend);
      const job = notify(req, env, m); if (ctx && ctx.waitUntil) ctx.waitUntil(job); else await job;
      return json(req, { ok: true });
    }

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
