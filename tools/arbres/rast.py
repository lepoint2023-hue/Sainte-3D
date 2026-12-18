import os,concurrent.futures as cf
from PIL import Image
from ex import exp
X0=-8250;YT=7555;W,H=7700,6740;R=2
def mosaic(svc,name,fmt,mode,extra=None):
  nx,ny=5,5;tw,th=W//nx,H//ny;jobs=[]
  for i in range(nx):
    for j in range(ny):
      x0=X0+i*tw*R;yt=YT-j*th*R;jobs.append((i,j,x0,yt-th*R,x0+tw*R,yt))
  def go(jb):
    i,j,a,b,c,d=jb;out=f'/tmp/tr/{name}_{i}_{j}.{fmt}'
    if not os.path.exists(out):exp(svc,a,b,c,d,tw,th,out,fmt,extra)
  with cf.ThreadPoolExecutor(5) as ex:list(ex.map(go,jobs))
  M=Image.new(mode,(W,H))
  for i,j,*_ in jobs:M.paste(Image.open(f'/tmp/tr/{name}_{i}_{j}.{fmt}').convert(mode),(i*tw,j*th))
  M.save(f'/tmp/tr/{name}.png');print(name,M.size)
mosaic('FORET/MASQUES_FORESTIERS','mf','png','L',{'layers':'show:0','transparent':'false'})
mosaic('IMAGERIE/ORTHO_2024_IR','ir','jpg','RGB')
