import math,subprocess,urllib.parse,sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
LAT0,LON0=50.0095,5.53;kx=111320*math.cos(math.radians(LAT0));ky=110574
def exp(svc,x0,y0,x1,y1,w,h,out,fmt='png',extra=None):
  bb=f'{LON0+x0/kx},{LAT0+y0/ky},{LON0+x1/kx},{LAT0+y1/ky}'
  dl=(x1-x0)/kx;dt=(y1-y0)/ky;rw,rh=w,round(w*dt/dl)
  if rh>4096:rw,rh=round(4096*dl/dt),4096
  if rw>4096:rw,rh=4096,round(4096*dt/dl)
  p={'bbox':bb,'bboxSR':4326,'imageSR':4326,'size':f'{rw},{rh}','format':fmt,'f':'image'}
  if extra:p.update(extra)
  for a in range(3):
    subprocess.run(['curl','-s','-m','240','-o',out,f'https://geoservices.wallonie.be/arcgis/rest/services/{svc}/MapServer/export?'+urllib.parse.urlencode(p)])
    try:
      im=Image.open(out);im.load()
      if im.size!=(w,h):im.resize((w,h),Image.BILINEAR if fmt!='png8' else Image.NEAREST).save(out)
      return True
    except Exception as e:print('retry',e,open(out,'rb').read()[:200])
  return False
