import struct,numpy as np
from PIL import Image
def decode(path):
  a=np.asarray(Image.open(path).convert('RGB')).reshape(-1);n=int(a[0])|(int(a[1])<<8)|(int(a[2])<<16);b=a[3:3+n].tobytes()
  W,H,X0,YT=struct.unpack('<iiii',b[:16]);o=16;lab=np.zeros((H,W),np.uint8)
  for r in range(H):
    nr,=struct.unpack_from('<H',b,o);o+=2;c=0
    for k in range(nr):
      v=b[o];L,=struct.unpack_from('<H',b,o+1);o+=3;lab[r,c:c+L]=v;c+=L
  return lab,X0,YT
if __name__=='__main__':
  lab,X0,YT=decode('/home/claude/sainte-3d/forest.png');np.save('/tmp/tr/lab.npy',lab);print(lab.shape,X0,YT,np.bincount(lab.ravel()))
