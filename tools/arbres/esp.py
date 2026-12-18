import json,math,subprocess,urllib.parse,sys
LAT0,LON0=50.0095,5.53;kx=111320*math.cos(math.radians(LAT0));ky=110574
def q(layer,x0,y0,x1,y1):
  B=f'{LON0+x0/kx},{LAT0+y0/ky},{LON0+x1/kx},{LAT0+y1/ky}';out=[];off=0
  while True:
    p=urllib.parse.urlencode({'geometry':B,'geometryType':'esriGeometryEnvelope','inSR':4326,'outSR':4326,'outFields':'TYPE,CLASSE','returnGeometry':'true','resultOffset':off,'resultRecordCount':2000,'f':'json'})
    for a in range(4):
      r=subprocess.run(['curl','-s','-m','180',f'https://geoservices.wallonie.be/arcgis/rest/services/FAUNE_FLORE/ESP_LIGNEUX/MapServer/{layer}/query?'+p],capture_output=True).stdout
      try:d=json.loads(r);break
      except Exception:d=None
    fs=d['features'];out+=fs
    if not d.get('exceededTransferLimit') and len(fs)<2000:break
    off+=len(fs)
  T=lambda lo,la:[round((lo-LON0)*kx,1),round((la-LAT0)*ky,1)]
  res=[]
  for f in out:
    g=f['geometry'];a=f['attributes']
    if 'x' in g:geo=T(g['x'],g['y'])
    elif 'paths' in g:geo=[[T(*p) for p in pa] for pa in g['paths']]
    else:geo=[[T(*p) for p in ri] for ri in g['rings']]
    res.append([a.get('TYPE'),a.get('CLASSE'),geo])
  return res
if __name__=='__main__':
  x0,y0,x1,y1=map(float,sys.argv[1:5])
  R={l:q(l,x0,y0,x1,y1) for l in (1,2,3)}
  json.dump(R,open(sys.argv[5],'w'))
  from collections import Counter
  for l in R:print(l,len(R[l]),Counter((a,b) for a,b,_ in R[l]).most_common(8))
