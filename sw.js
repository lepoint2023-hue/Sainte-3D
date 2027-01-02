/* Service worker : la carte fonctionne aussi hors connexion (fichiers mis en cache au fil de la visite ou via « Hors connexion »). */
const C = 'carte3d-v1';
const CDN = ['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js'];
const FRESH = /(\/|index\.html|\.json)$/;
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(C);
    try { const o = await (await fetch('offline.json', { cache: 'no-store' })).json(); await c.addAll(o.core.concat(CDN)); } catch (err) {}
    self.skipWaiting();
  })());
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== C) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const own = u.origin === self.location.origin, cdn = CDN.some(x => r.url.startsWith(x.split('?')[0]));
  if (!own && !cdn) return;
  if (own && /\/livre-dor\//.test(u.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    if (own && FRESH.test(u.pathname)) {           // index et données : réseau d'abord, cache en secours (no-cache : sinon le navigateur ressert l'ancienne page pendant 10 min après une publication)
      try { const n = await fetch(r.url, { cache: 'no-cache' }); if (n.ok) c.put(u.pathname, n.clone()); return n; }
      catch (err) { return (await c.match(u.pathname)) || (await c.match(r, { ignoreSearch: true })) || Response.error(); }
    }
    /* images, voix, vidéos : cache d'abord. Un fichier demandé avec « ?v= » doit être exactement cette version ;
       sinon on va le chercher, et l'ancienne version ne sert plus que hors connexion */
    const ver = own && u.searchParams.has('v'), old = await c.match(r.url, { ignoreSearch: true }), hit = ver ? await c.match(r.url) : old;
    const keep = async n => { if (ver) for (const k of await c.keys(r.url, { ignoreSearch: true })) await c.delete(k); await c.put(ver ? r.url : r.url.split('?')[0], n); };
    if (hit && !r.headers.get('range')) {  // on sert le cache ; au plus une fois par jour, on demande au serveur si le fichier a changé (sinon rien n'est retéléchargé)
      const age = Date.now() - Date.parse(hit.headers.get('date') || 0);
      if (own && !(age < 864e5)) e.waitUntil(fetch(r.url, { cache: 'no-cache' }).then(n => { if (n.ok && n.status === 200) return keep(n); }).catch(() => {}));
      return hit;
    }
    const part = async h => { // lecture par morceaux : on renvoie le fichier entier en 206
      const b = await h.blob(), m = /bytes=(\d+)-(\d*)/.exec(r.headers.get('range')) || [0, 0, ''];
      const s = +m[1], end = m[2] ? +m[2] : b.size - 1;
      return new Response(b.slice(s, end + 1), { status: 206, headers: { 'Content-Type': h.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${s}-${end}/${b.size}`, 'Content-Length': String(end - s + 1), 'Accept-Ranges': 'bytes' } });
    };
    if (hit) return part(hit);
    /* vidéos et leurs voix : le navigateur lit au fur et à mesure, sans attendre le fichier entier (le garder en cache se fait via « Hors connexion ») */
    if (own && /\.mp4$|\/voix\/films\//.test(u.pathname) && r.headers.get('range')) { try { return await fetch(r); } catch (err) { return old ? part(old) : Response.error(); } }
    try {
      const n = await fetch(r.headers.get('range') ? new Request(r.url) : r);
      if (n.ok && n.status === 200) e.waitUntil(keep(n.clone()).catch(() => {}));
      if (r.headers.get('range') && n.status === 200) return n;
      return n;
    } catch (err) { return old ? (r.headers.get('range') ? part(old) : old) : Response.error(); }
  })());
});
self.addEventListener('message', e => {
  if (!e.data || e.data.type !== 'precache') return;
  const port = e.ports[0], list = e.data.urls;
  (async () => {
    const c = await caches.open(C); let done = 0, fail = 0; const N = 6; let i = 0;
    async function worker() { while (i < list.length) { const u = list[i++];
      try { if (!(await c.match(u, { ignoreSearch: true }))) { const n = await fetch(u); if (n.ok) await c.put(u, n); else fail++; } } catch (err) { fail++; }
      done++; if (done % 10 === 0 || done === list.length) port.postMessage({ done, total: list.length, fail }); } }
    await Promise.all(Array.from({ length: N }, worker));
    port.postMessage({ done: list.length, total: list.length, fail, end: true });
  })();
});
