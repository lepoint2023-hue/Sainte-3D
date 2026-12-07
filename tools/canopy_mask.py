import sys,numpy as np
from PIL import Image
from scipy import ndimage as ndi
Image.MAX_IMAGE_PIXELS=None
def mask_from_hill(h,win=5,mthr=165,sthr=28):
  h=h.astype(np.float32)
  m=ndi.uniform_filter(h,win);s=np.sqrt(np.maximum(0,ndi.uniform_filter(h*h,win)-m*m))
  return (m<mthr)|(s>sthr)
