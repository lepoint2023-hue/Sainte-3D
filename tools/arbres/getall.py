import json,concurrent.futures as cf
from esp import q
X0,Y0,X1,Y1=-8250,-5925,7150,7550;S=3000
jobs=[(x,y) for x in range(X0,X1,S) for y in range(Y0,Y1,S)]
def go(j):
  x,y=j;return {l:q(l,x,y,min(x+S,X1),min(y+S,Y1)) for l in (1,2,3)}
R={1:[],2:[],3:[]}
with cf.ThreadPoolExecutor(4) as ex:
  for r in ex.map(go,jobs):
    for l in r:R[l]+=r[l]
# dedup (features crossing tiles)
for l in R:
  seen=set();out=[]
  for f in R[l]:
    k=json.dumps(f[2])[:120]
    if k in seen:continue
    seen.add(k);out.append(f)
  R[l]=out
json.dump(R,open('esp_all.json','w'));print({l:len(R[l]) for l in R})
