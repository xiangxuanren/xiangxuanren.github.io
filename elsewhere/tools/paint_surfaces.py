"""Wrap Porch's original shell study round its dome and extend edge paint for the other solids."""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates
root=Path(__file__).resolve().parents[1]/'art'
files=['bridge-ant','cloud-elephant','harbor-seahorse','vlaworld','occtrans','pixelpilot','dualattention','ship','untrack','radar','focusgs','bikt','occgen','sparsepp','veon']
for name in files:
    im=np.array(Image.open(root/(name+'.webp')).convert('RGBA'))
    ix=distance_transform_edt(im[:,:,3]<160,return_distances=False,return_indices=True)
    rgb=im[ix[0],ix[1],:3]; Image.fromarray(rgb).save(root/('skin-'+name+'.webp'),quality=88,method=5)
# A periodic longitudinal texture with the same blue, ochre and sage brushwork
# as the original. Map the shell silhouette continuously over the crown.
im=np.array(Image.open(root/'house-turtle.webp').convert('RGB').resize((450,282)))
u,v=np.meshgrid(np.linspace(0,1,512),np.linspace(0,1,256))
theta=v*np.pi*.54; phi=u*2*np.pi
x=-np.cos(phi)*np.sin(theta); y=np.cos(theta); z=np.sin(phi)*np.sin(theta)
# Mirror front and rear around the spine. Sample inward of the original outline.
sx=187+x*119; sy=178-y*128 + 3*z*z
rgb=np.stack([map_coordinates(im[:,:,i],[sy,sx],order=1,mode='nearest') for i in range(3)],axis=-1)
Image.fromarray(rgb.astype('uint8')).save(root/'porch-shell.webp',quality=95,method=6)
# A seamless sheet of pigment for ground and architecture, varied at two
# scales. Warm paper fibres and a muted brush grain remain subordinate to hue.
rng=np.random.default_rng(413); noise=rng.normal(size=(384,384))
def normalized(n):return (n-n.mean())/n.std()
broad=normalized(gaussian_filter(noise,(17,26),mode='wrap'))
brush=normalized(gaussian_filter(noise,(1.2,6),mode='wrap'))
wash=normalized(gaussian_filter(noise,(6,11),mode='wrap'))
grain=np.uint8(np.clip(236+6.8*broad+4.4*wash+3.6*brush+2.8*noise,197,255))
Image.fromarray(grain).convert('RGB').save(root/'paper-grain.webp',quality=89,method=5)
# Unwrap the front and back of Isle's curved hull in the original artist's pigments.
# The physical eyelid has its own raised crescent, so first lift that detail off the skin.
import cv2
im=np.array(Image.open(root/'sky-whale.webp').convert('RGB').resize((475,372)))
rr,gg,bb=im.astype(float).transpose(2,0,1)
eyes=np.zeros(im.shape[:2],np.uint8)
eyes[166:203,106:174]=((rr[166:203,106:174]>145)&(gg[166:203,106:174]>110)&(bb[166:203,106:174]<gg[166:203,106:174])).astype('uint8')*255
im=cv2.inpaint(im,cv2.dilate(eyes,np.ones((3,3),np.uint8)),3,cv2.INPAINT_TELEA)
lung=np.array([.0,.077,.21,.38,.55,.71,.85,.94,1.])
xs=np.array([10,35,88,149,208,282,345,381,397])
top=[148,122,126,146,166,180,173,149,127]
bottom=[170,233,278,309,318,298,254,195,141]
U,V=np.meshgrid(np.linspace(0,1,768),np.linspace(0,1,384))
x=np.interp(U,lung,xs)
frac=((1-np.cos(V*2*np.pi))*.5)**.79
y=np.interp(U,lung,top)*(1-frac)+np.interp(U,lung,bottom)*frac
rgb=np.stack([map_coordinates(im[:,:,i],[y,x],order=1,mode='nearest') for i in range(3)],axis=-1)
# Remove roof-reflections and paper showing at the thin spine of the study.
contaminated=(frac<.28)&((rgb[:,:,0]>rgb[:,:,2]*.86)|(rgb[:,:,2]<55))
near=distance_transform_edt(contaminated,return_distances=False,return_indices=True)
rgb[contaminated]=rgb[near[0][contaminated],near[1][contaminated]]
Image.fromarray(rgb.astype('uint8')).save(root/'isle-hull.webp',quality=95,method=5)
