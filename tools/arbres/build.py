import json,struct,math,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as ndi
Image.MAX_IMAGE_PIXELS=None
X0=-8250;YT=7555;W,H=7700,6740;R=2
D=json.load(open('/home/claude/sainte-3d/tillet.json'))
px=lambda x,y:((x-X0)/R,(YT-y)/R)
mf=np.asarray(Image.open('mf.png'))==112
ir=np.asarray(Image.open('ir.png'),np.float32);red=ndi.uniform_filter(ir[:,:,0],5);rs=ndi.uniform_filter(ir[:,:,0],15)
E=json.load(open('esp_all.json'))
# bosquets -> masque
bim=Image.new('L',(W,H),0);bd=ImageDraw.Draw(bim)
for t,c,g in E['3']:
  for k,ri in enumerate(g):bd.polygon([px(*p) for p in ri],fill=0 if k else 1)
can=mf|np.asarray(bim,bool)
# exclusions : bâtiments, routes, eau
img=Image.new('L',(W,H),0);dr=ImageDraw.Draw(img)
for b in D['b']:
  a=b[0]
  if len(a)>=6:dr.polygon([px(a[k],a[k+1]) for k in range(0,len(a),2)],fill=1)
RW={'primary':11,'secondary':10,'tertiary':9,'unclassified':7,'residential':8,'living_street':7,'service':5,'track':4,'path':2,'footway':2,'cycleway':3,'trunk':12,'trunk_link':9}
for k,a,*_ in D['r']:
  if len(a)>=4:dr.line([px(a[i],a[i+1]) for i in range(0,len(a),2)],fill=1,width=max(1,int(RW.get(k,4)/R)))
for k,a,*_ in D['l']:
  if k in('water','basin','reservoir','swimming_pool','pitch') and len(a)>=6:dr.polygon([px(a[i],a[i+1]) for i in range(0,len(a),2)],fill=1)
for k,a,*_ in D['w']:
  if len(a)>=4:dr.line([px(a[i],a[i+1]) for i in range(0,len(a),2)],fill=1,width=3 if k=='river' else 1)
ex=np.asarray(img,bool)
can&=~ex
lum=np.load('/tmp/tr/lum.npy').astype(np.float32);lum=ndi.uniform_filter(lum,9)
can&=~(lum>74)
can=ndi.binary_opening(can,iterations=1)
lo,hi=118,150
lab=np.zeros((H,W),np.uint8);lab[can]=1;lab[can&(rs<lo)]=2;lab[can&(rs>=hi)]=3
out=bytearray(struct.pack('<iiii',W,H,X0,YT))
for r in range(H):
  row=lab[r];ch=np.flatnonzero(np.diff(row))+1;st=np.r_[0,ch];en=np.r_[ch,W];runs=[]
  for a,b in zip(st,en):
    L=int(b-a);v=int(row[a])
    while L>65535:runs.append((v,65535));L-=65535
    runs.append((v,L))
  out+=struct.pack('<H',len(runs))
  for v,L in runs:out+=struct.pack('<BH',v,L)
def carrier(buf,path):
  n=len(buf);data=bytes([n&255,(n>>8)&255,(n>>16)&255])+bytes(buf);w=1024;h=-(-len(data)//(3*w));data+=bytes(w*h*3-len(data))
  Image.frombytes('RGB',(w,h),data).save(path,optimize=False);print(path,n)
carrier(out,'/tmp/tr/forest.png')
Image.fromarray((lab>0).astype(np.uint8)*255).resize((1024,round(1024*H/W)),Image.BILINEAR).save('/tmp/tr/canopy.png')
# ---- arbres hors forêt (ESP) ----
rng=np.random.default_rng(7);T=[]
def irv(x,y):
  c,r=px(x,y);c=int(min(W-1,max(0,c)));r=int(min(H-1,max(0,r)));return red[r,c]
def bad(x,y):
  c,r=px(x,y);c=int(c);r=int(r);return not(0<=c<W and 0<=r<H) or ex[r,c] or lab[r,c]>0
def tree(x,y,kind):
  if bad(x,y):return
  v=irv(x,y);u=rng.random()
  c,r=px(x,y);lv=lum[min(H-1,max(0,int(r))),min(W-1,max(0,int(c)))]
  if v<lo or lv<44:sp=0 if u<.7 else 1
  elif kind=='haie':sp=9 if u<.7 else (6 if u<.85 else 7)
  else:sp=6 if u<.4 else 5 if u<.7 else 7 if u<.85 else 8 if u<.92 else 9
  if kind=='haie':h=4+rng.random()*4
  else:
    from_t=[16,15,18,15,15,13,12,10,18,7,9][sp];h=from_t+rng.random()*8
  T.append((x,y,sp,h))
for t,c,g in E['1']:tree(g[0],g[1],'arbre')
for t,c,g in E['2']:
  kind='haie' if t=='Haie' else 'align';sp=3.2 if kind=='haie' else 8.0
  for pa in g:
    acc=rng.random()*sp
    for (ax,ay),(bx,by) in zip(pa,pa[1:]):
      L=math.hypot(bx-ax,by-ay);d=acc
      while d<L:
        f=d/L;j=rng.normal(0,.5,2) if kind=='haie' else (0,0)
        tree(ax+(bx-ax)*f+j[0],ay+(by-ay)*f+j[1],kind);d+=sp*(0.8+0.4*rng.random())
      acc=d-L
buf=bytearray(struct.pack('<i',len(T)))
for x,y,sp,h in T:buf+=struct.pack('<hhBB',int(round(x)),int(round(y)),sp,int(min(40,round(h))))
carrier(buf,'/tmp/tr/ligneux.png')
print('arbres hors forêt',len(T),'forest frac',(lab>0).mean())
np.save('/tmp/tr/lab_new.npy',lab)
