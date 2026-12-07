import json,sys,re
sys.path.insert(0,'.')
from i18n_ui import UI,PARTS
from i18n_lieux1 import LX1
from i18n_lieux2 import LX2
LX={**LX1,**LX2}
L=json.load(open('../lieux.json'))
T={}
for fr,en,nl,de in UI:T[fr]=[en,nl,de]
for o in L:
  x=LX.get(o['id'])
  if not x:print('manque',o['id']);continue
  T[o['texte']]=[x[l][0] for l in('en','nl','de')]
  if o.get('pratique'):T[o['pratique']]=[x[l][1] for l in('en','nl','de')]
from i18n_tours import TOURS_TXT,STOPS,INTRO_GUERRE
for fr,en,nl,de in TOURS_TXT:T[fr]=[en,nl,de]
for st in STOPS:T[st[5]]=[st[6],st[7],st[8]]
T[INTRO_GUERRE[0]]=list(INTRO_GUERRE[1:])
for fr,en,nl,de in [('Herbaimont – secteur de la station de triage','Herbaimont – clearing station area','Herbaimont – gebied van de triagepost','Herbaimont – Bereich des Verbandplatzes'),('Sprimont – le pont détruit','Sprimont – the destroyed bridge','Sprimont – de vernielde brug','Sprimont – die zerstörte Brücke'),('Cimetière de la FNAPG','FNAPG cemetery','Begraafplaats van de FNAPG','Friedhof der FNAPG'),('Église Saint-Martin de Rechrival','Saint-Martin church, Rechrival','Sint-Martinuskerk van Rechrival','Kirche Saint-Martin in Rechrival'),('Hameau','Hamlet','Gehucht','Weiler')]:T[fr]=[en,nl,de]
import json as _j
open('../tours_stops.js','w').write('const VSTOPS='+_j.dumps({st[0]:{'id':st[0],'nom':st[1],'tag':st[2],'x':st[3],'y':st[4],'texte':st[5],'v':1} for st in STOPS},ensure_ascii=False)+';\nconst INTRO_GUERRE='+_j.dumps(INTRO_GUERRE[0],ensure_ascii=False)+';\n')
P=[[a]+[re.sub(r'\\(\d)',r'$\1',s) for s in (b,c,d)] for a,b,c,d in PARTS]
json.dump({'t':T,'p':P},open('../i18n.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(T),len(P))
