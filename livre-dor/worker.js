// Sainte-Ode 3D — livre d'or et histoires des visiteurs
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

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname;
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors(req) });

    // Messages publiés (lecture publique)
    if (req.method === 'GET' && p === '/messages') {
      const list = await getList(env, 'public');
      const type = url.searchParams.get('type'), lieu = url.searchParams.get('lieu');
      const out = list.filter(m => (!type || m.type === type) && (!lieu || m.lieu === lieu))
        .map(({ id, type, lieu, nom, origine, texte, date }) => ({ id, type, lieu, nom, origine, texte, date }));
      return json(req, out);
    }

    // Nouveau message (en attente de validation)
    if (req.method === 'POST' && p === '/messages') {
      let b; try { b = await req.json(); } catch { return json(req, { error: 'format' }, 400); }
      if (b.site) return json(req, { ok: true }); // champ piège anti-robots
      const type = b.type === 'histoire' ? 'histoire' : 'livre';
      const texte = clean(b.texte, MAX_TXT), nom = clean(b.nom, MAX_NOM) || 'Anonyme';
      const origine = clean(b.origine, MAX_NOM), lieu = clean(b.lieu, MAX_LIEU), lieuNom = clean(b.lieuNom, 120);
      if (texte.length < 5) return json(req, { error: 'court' }, 400);
      if (!b.accord) return json(req, { error: 'accord' }, 400);
      // limite : 5 messages par heure et par connexion (empreinte, pas l'adresse IP en clair)
      const ip = req.headers.get('CF-Connecting-IP') || 'x';
      const k = 'rl:' + await sha(ip + new Date().toISOString().slice(0, 13));
      const n = +(await env.SO3D.get(k) || 0);
      if (n >= 5) return json(req, { error: 'trop' }, 429);
      await env.SO3D.put(k, String(n + 1), { expirationTtl: 3700 });
      const m = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), type, lieu, lieuNom, nom, origine, texte,
        lang: clean(b.lang, 5), date: new Date().toISOString().slice(0, 10) };
      const pend = await getList(env, 'pending');
      if (pend.length > 500) return json(req, { error: 'plein' }, 503);
      pend.push(m); await putList(env, 'pending', pend);
      return json(req, { ok: true });
    }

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
