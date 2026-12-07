"""Étend tillet.json avec les données OSM d'une zone plus grande.
usage: python3 extend.py tillet.json ext_osm.json ext_routes.json grid_z.json out.json
- garde les entités de l'ancien jeu ; ajoute celles d'OSM qui n'ont aucun sommet dans l'ancienne emprise
- remplace les promenades par le jeu complet (relations entières)
- remplace la grille d'altitude (grid_z.json = {x0,y0,step,nx,ny,z})
Les bâtiments ajoutés reçoivent hauteur=None, sol=None (à compléter par heights.py)."""
import json, math, sys
old, osmf, rtf, gzf, outf = sys.argv[1:6]
d = json.load(open(old))
O = json.load(open(osmf))
lat0, lon0 = d['origin']
kx = 111320 * math.cos(math.radians(lat0)); ky = 110574
def xy(la, lo): return [round((lo - lon0) * kx), round((la - lat0) * ky)]
og = d['grid']; OX0, OY0 = og['x0'], og['y0']; OX1 = OX0 + (og['nx'] - 1) * og['step']; OY1 = OY0 + (og['ny'] - 1) * og['step']
G = json.load(open(gzf)); X0, Y0 = G['x0'], G['y0']; X1 = X0 + (G['nx'] - 1) * G['step']; Y1 = Y0 + (G['ny'] - 1) * G['step']
def in_old(x, y): return OX0 <= x <= OX1 and OY0 <= y <= OY1
def in_new(x, y): return X0 - 300 <= x <= X1 + 300 and Y0 - 300 <= y <= Y1 + 300

N = {n[0]: n[1:] for n in O['n']}
W = {w[0]: (w[1], w[2]) for w in O['w']}
def coords(ids):
    out = []
    for i in ids:
        p = N.get(i)
        if p: out += xy(p[0], p[1])
    return out
def new_only(c):
    pts = list(zip(c[0::2], c[1::2]))
    return pts and not any(in_old(x, y) for x, y in pts) and any(in_new(x, y) for x, y in pts)

ROADK = {'track','unclassified','path','tertiary','secondary','service','residential','trunk','footway','trunk_link','tertiary_link','cycleway','raceway','steps','living_street','primary','primary_link','secondary_link','bridleway','pedestrian'}
LANDK = {'landuse','natural','leisure','amenity'}
LANDV = {'meadow','forest','residential','water','grassland','farmland','grass','tree_row','farmyard','scrub','shelter','parking','pitch','plant_nursery','basin','cemetery','industrial','wetland','school','wood','grave_yard','commercial','heath','sports_centre','park','rock','playground','swimming_pool','orchard','quarry','allotments','retail','reservoir'}
PK = ('amenity','tourism','leisure','place','historic','sport','natural','shop','man_made','craft','emergency','office')
SKIPTAG = ('source', 'note', 'fixme', 'created_by', 'check_date')
def clean(t): return {k: v for k, v in t.items() if not k.startswith(SKIPTAG)}

nb = nr = nw = nl = npn = 0
used_in_mp = set()
# multipolygones (forêts, prairies…) : anneaux extérieurs
def rings(members):
    segs = [W[m[1]][0] for m in members if m[0] == 'w' and m[2] in ('outer', '') and m[1] in W]
    rs = []
    while segs:
        r = list(segs.pop(0)); ch = True
        while ch and r[0] != r[-1]:
            ch = False
            for k, s in enumerate(segs):
                if s[0] == r[-1]: r += s[1:]
                elif s[-1] == r[-1]: r += s[::-1][1:]
                elif s[-1] == r[0]: r = s[:-1] + r
                elif s[0] == r[0]: r = s[::-1][:-1] + r
                else: continue
                segs.pop(k); ch = True; break
        rs.append(r)
    return rs
for rid, mem, t in O['r']:
    if not t or t.get('type') != 'multipolygon': continue
    kind = next((t[k] for k in LANDK if t.get(k) in LANDV), None)
    if t.get('building'):
        continue
    if not kind: continue
    for r in rings(mem):
        c = coords(r)
        if len(c) >= 6 and new_only(c):
            d['l'].append([kind, c, t.get('name', '')]); nl += 1
    for m in mem:
        if m[0] == 'w': used_in_mp.add(m[1])

for wid, (ids, t) in W.items():
    if not t: continue
    c = None
    def C():
        return coords(ids)
    if t.get('building'):
        c = C()
        if len(c) >= 6 and new_only(c):
            d['b'].append([c, clean(t), None, None]); nb += 1
        continue
    hw = t.get('highway')
    if hw in ROADK:
        c = C()
        if len(c) >= 4 and new_only(c):
            d['r'].append([hw, c, t.get('name', '')]); nr += 1
        continue
    ww = t.get('waterway')
    if ww in ('stream', 'river', 'ditch', 'canal', 'drain'):
        c = C()
        if len(c) >= 4 and new_only(c):
            d['w'].append([ww, c, t.get('name', '')]); nw += 1
        continue
    kind = next((t[k] for k in LANDK if t.get(k) in LANDV), None)
    if kind and wid not in used_in_mp:
        c = C()
        if len(c) >= 6 and new_only(c):
            d['l'].append([kind, c, t.get('name', '')]); nl += 1
            if any(k in t for k in PK) and t.get('name'):
                cx = round(sum(c[0::2]) / (len(c) // 2)); cy = round(sum(c[1::2]) / (len(c) // 2))
                d['p'].append([[cx, cy], clean(t)]); npn += 1
for n in O['n']:
    if len(n) < 4: continue
    t = n[3]
    if not any(k in t for k in PK): continue
    p = xy(n[1], n[2])
    if in_old(*p) or not in_new(*p): continue
    d['p'].append([p, clean(t)]); npn += 1

# promenades : jeu complet
R = json.load(open(rtf)); routes = []
for tags, ways, nsub in R:
    if not ways: continue
    segs = [sum((xy(a, b) for a, b in w), []) for w in ways if len(w) >= 2]
    if not any(in_new(x, y) for s in segs for x, y in zip(s[0::2], s[1::2])): continue
    ln = sum(math.hypot(s[i] - s[i - 2], s[i + 1] - s[i - 1]) for s in segs for i in range(2, len(s), 2))
    t = {k: tags[k] for k in ('name', 'ref', 'colour', 'osmc:symbol', 'network') if k in tags}; t['len'] = round(ln)
    routes.append([t, segs])
d['routes'] = routes
d['grid'] = G
d.pop('trees', None)
json.dump(d, open(outf, 'w'), separators=(',', ':'), ensure_ascii=False)
print('bâtiments +', nb, 'routes +', nr, 'eau +', nw, 'sols +', nl, 'points +', npn, 'balades', len(routes))
