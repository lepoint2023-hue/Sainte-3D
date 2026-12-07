"""Ajoute une adresse lisible ('adr') aux services de services.json, d'après les bâtiments adressés et les lieux-dits de tillet.json."""
import json,math,sys
d=json.load(open('tillet.json'));S=json.load(open('services.json'))
A=[]
for b in d['b']:
  t=b[1] or {}
  if t.get('addr:street'):
    p=b[0];A.append((sum(p[0::2])/(len(p)//2),sum(p[1::2])/(len(p)//2),t['addr:street'],t.get('addr:housenumber','')))
V=[(p[0][0],p[0][1],p[1]['name']) for p in d['p'] if p[1].get('place') in('village','hamlet','town')]
LD=[(p[0][0],p[0][1],p[1]['name']) for p in d['p'] if p[1].get('place')=='locality']
for s in S:
  if s[0] in('banc','bus','tri'):continue
  x,y=s[1],s[2]
  a=min(A,key=lambda q:math.hypot(q[0]-x,q[1]-y));da=math.hypot(a[0]-x,a[1]-y)
  v=min(V,key=lambda q:math.hypot(q[0]-x,q[1]-y));vil={'Sainte-Ode':'Amberloup','Moulin des Trois-Ponts':'Amberloup'}.get(v[2],v[2])
  if da<60: adr=f"{a[2]} {a[3]}".strip()+f", {vil}"
  elif da<250: adr=f"{a[2]}, près du n° {a[3]}, {vil}" if a[3] else f"{a[2]}, {vil}"
  else:
    l=min(LD,key=lambda q:math.hypot(q[0]-x,q[1]-y)) if LD else None
    dist=round(math.hypot(v[0]-x,v[1]-y)/100)/10
    adr=(f"Lieu-dit {l[2]}, " if l and math.hypot(l[0]-x,l[1]-y)<500 else "")+f"à {str(dist).replace('.',',')} km de {vil} (hors agglomération)"
  t=s[3] if len(s)>3 else {}
  t['adr']=adr
  if len(s)>3:s[3]=t
  else:s.append(t)
json.dump(S,open('services.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(S))
