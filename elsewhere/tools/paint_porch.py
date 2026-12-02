"""Wrap the first Porch illustration around the two flanks and belly of its shell."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import map_coordinates, gaussian_filter, distance_transform_edt

art = Path(__file__).resolve().parents[1] / "art"
source = np.asarray(Image.open(art / "house-turtle.webp").convert("RGBA").resize((450, 282), Image.Resampling.LANCZOS))
rgb = source[:, :, :3].astype(float)
yy, xx = np.indices(source.shape[:2])
r, g, b = rgb.transpose(2, 0, 1)
# The far and near hinged panels are separate solids. Lay blue under the pin
# and the opened awning so that neither side carries a second painted flap.
curve = np.linspace(0, 1, 180)
def bezier(a, b, c, d):
    t = curve
    return a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3
awning_top = np.interp(xx, bezier(221,263,320,352), bezier(151,132,142,200))
panel = ((xx > 220) & (yy > awning_top-3.5)) | ((xx-222)**2+(yy-151)**2 < 100)
panel = gaussian_filter(panel.astype(float), 1.4)
grain = np.random.default_rng(39).normal(0, 1, r.shape)
grain = gaussian_filter(grain, (2, 4)) * 17 + grain * 2.3
indigo = np.stack((25+grain, 46+grain, 132+grain), axis=-1)
rgb = rgb*(1-panel[:,:,None])+indigo*panel[:,:,None]
xs = [20, 35, 51, 67, 86, 105, 129, 155, 183, 208, 225, 247, 267, 289, 309, 324, 331]
roof = [184,173,152,120,94,75,59,48,42,39,41,48,63,88,119,139,146]
hem = [185,193,199,202,205,209,212,213,212,207,205,201,195,184,168,153,147]
u, t = np.meshgrid(np.linspace(0,1,768), np.linspace(0,1,512))
x = xs[0]+u*(xs[-1]-xs[0])
h = PchipInterpolator(xs,roof)(x)
l = PchipInterpolator(xs,hem)(x)
phi = t*2*np.pi
upper = np.cos(phi) >= 0
frac = np.minimum(1, 1-np.cos(phi))**.77
y = h+(l-h)*(.045+.905*frac)
good = (source[:, :, 3]>180)
nearest=distance_transform_edt(~good,return_distances=False,return_indices=True)
rgb=rgb[nearest[0],nearest[1]]
colour=np.stack([map_coordinates(rgb[:,:,i], [y,x], order=1, mode="nearest") for i in range(3)],axis=-1)
# The plastron is hand-seamed along its longitudinal and transverse joins.
tint = .5+.5*np.cos(phi*2.0)
under = np.empty(colour.shape)
for i,(lo,hi) in enumerate([(192,230),(129,179),(64,104)]):
    under[:,:,i]=lo+(hi-lo)*tint+3*np.sin(u*9.3+phi)
seams = (np.cos((u-.51)*25+1.42*np.cos(phi*2.))+.92 < 0) | (np.abs(np.sin(phi))<.014)
under[seams] *= .92
rgb = np.where(upper[:,:,None],colour,under)
Image.fromarray(np.uint8(np.clip(rgb,0,255))).save(art/"porch-finish.webp",quality=95,method=5)
