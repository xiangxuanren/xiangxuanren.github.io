"""Build the two paper sets from the original paintings (NumPy, OpenCV and Pillow).

Coordinates are traced on the original wide and tall compositions. Each path starts
with a point, then contains cubic Bezier segments in groups of six coordinates.
The page only loads the finished textures; the build tools are optional.
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parents[1] / "art"

# Thickness, rounded shoulder, section of the original painting.
WIDE = [
    # Cloud banks and the sun.
    (11, 5, "102 0  130 49 204 86 291 103  246 73 207 35 212 0"),
    (13, 9, "498 0  539 75 616 107 685 102  766 97 833 49 883 0"),
    (31, 18,"635 49  635 23 652 6 678 6  702 5 724 24 724 49  724 73 702 93 678 91  652 91 635 74 635 49"),
    (31, 8, "9 145  16 119 31 110 53 110  62 65 127 59 146 91  159 103 158 118 160 125  173 122 183 143 188 160  205 162 224 165 244 165  188 181 140 181 86 181  36 183 6 172 9 145"),
    (38, 6, "54 111  57 78 94 62 127 77  96 78 78 108 82 131  84 151 93 162 117 173  88 172 56 152 54 111"),
    (41, 6, "82 125  94 103 126 105 143 112  169 119 183 141 184 161  162 163 137 166 116 172  91 157 85 146 82 125"),
    (46, 6, "242 135  253 123 273 110 294 114  297 82 324 65 344 74  346 30 404 12 444 37  458 45 470 57 472 72  500 72 511 90 513 97  542 100 563 119 568 144  544 123 519 120 500 127  484 130 471 144 447 149  407 158 337 150 242 135"),
    (54, 9, "244 135  289 127 314 153 345 122  375 91 387 69 433 75  458 75 490 78 511 98  471 91 447 110 422 125  376 153 302 151 244 135"),
    (59, 4, "243 135  306 145 359 151 409 135  461 119 485 95 529 104  551 108 562 122 568 142  543 122 518 120 499 127  481 132 469 145 446 149  405 157 333 149 243 135"),
    (37, 4, "372 153  402 152 458 147 477 155  476 161 476 163 475 167  421 163 401 163 389 194  393 171 391 165 382 165  379 172 379 184 378 190  378 171 378 164 372 153"),
    (29, 8, "533 215  542 205 562 194 581 198  588 151 629 121 660 135  679 138 691 146 703 153  708 100 747 58 802 61  859 61 893 118 876 165  859 199 812 215 753 211  704 207 685 201 656 211  612 229 576 211 533 215"),
    (35, 6, "704 152  736 111 764 91 797 97  841 101 861 137 848 166  837 191 813 204 772 207  818 188 837 163 821 133  799 96 745 109 704 152"),
    (42, 4, "680 191  711 190 747 204 752 231  759 264 748 296 734 317  723 322 707 321 697 318  723 301 727 260 724 235  724 215 707 202 680 191"),
    # Terrace, the long spiral ramp, and the raised waterfall basin.
    (25, 10, "0 314  38 309 75 331 119 361  98 359 79 340 53 344  29 346 16 348 0 355"),
    (39, 9, "0 421  62 389 119 430 168 432  221 434 256 457 284 461  247 453 212 441 165 442  83 445 69 462 0 469"),
    (49, 8, "258 323  282 295 522 297 560 317  567 323 565 350 594 362  612 367 627 370 645 365  628 376 597 380 550 370  487 371 434 393 402 427  371 465 360 493 351 468  328 463 314 462 302 459  359 443 367 397 338 367  311 340 286 344 260 344"),
    (60, 5, "258 323  297 293 534 299 563 321  572 344 286 358 258 323"),
    (60, 8, "98 375  111 355 148 348 199 347  254 346 298 349 322 335  334 328 351 329 368 330  346 332 329 351 310 354  274 360 227 353 190 359  127 367 146 393 193 400  226 408 249 419 263 450  237 444 204 433 169 430  112 426 89 409 98 375"),
    (61, 8, "594 321  626 299 732 307 818 321  780 328 758 355 708 360  645 367 607 342 594 321"),
    (66, 3, "594 321  630 302 768 305 817 321  786 335 625 346 594 321"),
    # Lower bank and the two fans of paper foliage.
    (53, 8, "0 488  62 494 150 521 199 553  171 556 147 552 115 545  53 528 25 526 0 529"),
    (55, 8, "187 553  286 566 360 512 425 508  478 494 522 499 566 520  636 503 717 480 880 475  880 515 880 552 880 586  642 586 354 586 187 586"),
    (68, 7, "0 529  99 512 165 566 251 570  380 581 495 554 601 538  713 519 794 494 880 504  880 525 880 561 880 586  611 586 297 586 0 586"),
    (73, 5, "551 586  640 550 782 506 880 518  880 543 880 567 880 586"),
    (61, 5, "566 520  561 479 528 452 499 457  527 442 559 449 570 484  566 443 592 409 633 429  648 436 658 448 663 456  627 442 589 472 566 520"),
    (67, 5, "705 497  684 455 651 431 623 420  660 385 689 418 697 448  674 397 716 378 749 381  720 407 709 434 710 445  730 385 781 383 810 413  765 430 727 463 705 497"),
]
TALL = [
    (11, 7, "20 0  17 62 66 98 118 121  90 87 68 52 83 0"),
    (14, 7, "186 0  199 62 237 121 316 126  361 119 386 98 400 72  400 52 400 16 400 0"),
    (31, 16,"283 78  283 58 299 43 317 42  338 42 352 58 352 79  352 99 338 114 316 112  296 111 283 99 283 78"),
    (43, 8, "38 171  47 156 64 148 81 153  79 132 97 119 117 124  134 79 192 86 211 102  220 110 222 122 222 128  258 132 271 154 278 178  242 156 213 180 183 187  135 198 75 174 38 171"),
    (52, 7, "40 170  71 160 94 186 118 166  155 127 165 119 203 129  218 131 232 139 242 148  205 140 185 160 163 170  116 190 71 174 40 170"),
    (56, 4, "38 171  91 174 129 191 170 169  211 150 253 134 275 170  276 172 277 175 278 178  245 157 220 177 198 184  141 199 91 180 38 171"),
    (30, 7, "5 235  7 219 18 211 32 213  32 196 48 181 71 184  98 184 103 204 103 217  118 219 129 231 133 248  138 250 144 250 148 250  107 266 27 270 7 246"),
    (39, 5, "33 215  34 194 49 182 69 185  44 205 47 230 69 251  48 244 34 233 33 215"),
    (33, 7, "157 286  166 273 179 266 197 268  200 234 238 207 278 232  284 183 319 162 352 173  390 180 401 208 395 247  386 274 358 284 327 287  303 291 283 281 262 277  221 290 184 279 157 286"),
    (42, 5, "278 234  299 205 334 185 361 198  385 208 389 238 378 257  368 271 351 280 331 284  365 258 375 233 355 218  334 199 306 222 278 234"),
    (46, 4, "267 267  296 268 324 278 334 306  346 341 348 392 332 418  322 427 309 424 301 420  332 386 330 330 319 309  310 284 289 273 267 267"),
    (48, 8, "80 425  104 401 208 396 256 420  259 447 275 468 307 452  286 481 245 466 225 481  178 488 164 533 159 594  145 591 135 585 125 581  151 526 148 484 121 466  100 455 78 452 80 425"),
    (61, 4, "80 425  92 402 223 398 256 420  269 445 99 462 80 425"),
    (60, 7, "2 501  9 467 54 454 97 453  121 451 123 445 130 436  136 432 142 432 153 432  144 437 138 439 137 448  119 467 73 461 56 480  31 516 72 521 92 548  110 563 115 573 125 582  92 573 55 550 0 557"),
    (61, 6, "262 422  277 407 357 406 393 423  375 430 362 456 329 459  294 461 268 444 262 422"),
    (66, 3, "262 422  283 406 367 405 393 422  359 439 279 438 262 422"),
    (54, 5, "0 671  53 676 77 732 113 746  80 740 43 722 0 722"),
    (58, 7, "101 749  155 748 190 710 229 688  272 663 298 661 313 673  337 667 368 651 400 651  400 707 400 764 400 800  296 800 170 800 101 800"),
    (68, 7, "0 721  67 716 98 771 168 750  225 740 263 706 305 694  338 684 375 676 400 684  400 724 400 768 400 800  233 800 92 800 0 800"),
    (73, 4, "237 800  283 762 346 711 400 705  400 748 400 778 400 800"),
    (60, 4, "216 688  208 663 185 647 164 648  178 630 202 633 213 653  212 624 227 611 248 617  259 621 265 630 268 640  247 637 228 664 216 688"),
    (65, 5, "309 671  297 631 275 603 256 600  272 583 290 594 300 614  295 593 310 573 331 566  338 566 342 566 346 567  334 585 323 600 318 614  342 572 377 574 392 596  352 614 325 643 309 671"),
]


def outline(path, scale):
    points = np.fromstring(path, sep=" ").reshape(-1, 2)
    assert (len(points) - 1) % 3 == 0, path
    t = np.linspace(0, 1, 27)[:, None]
    parts = []
    for i in range(0, len(points) - 1, 3):
        a, b, c, d = points[i:i+4]
        parts.append((1-t)**3*a + 3*(1-t)**2*t*b + 3*(1-t)*t**2*c + t**3*d)
    return np.rint(np.vstack(parts) * scale).astype(np.int32)


def blurred(a, radius):
    return cv2.GaussianBlur(a, (0, 0), max(0.3, radius))


def shift(a, dx, dy):
    return cv2.warpAffine(a, np.float32([[1,0,dx],[0,1,dy]]),
                          (a.shape[1], a.shape[0]), borderMode=cv2.BORDER_REPLICATE)


def align_cut(points, pigment, scale):
    """Slide a smooth knife path to the nearby paint seam, along its normal."""
    loop = np.vstack((points, points[0])).astype(np.float32)
    length = np.r_[0, np.cumsum(np.linalg.norm(np.diff(loop,axis=0),axis=1))]
    samples = np.linspace(0,length[-1],max(32,round(length[-1]/scale)),endpoint=False)
    xy = np.stack([np.interp(samples,length,loop[:,i]) for i in (0,1)],axis=1)
    tangent = np.roll(xy,-1,axis=0) - np.roll(xy,1,axis=0)
    normals = tangent[:,::-1]*[-1,1] / np.maximum(0.01,np.linalg.norm(tangent,axis=1)[:,None])
    shifts = np.linspace(-3,3,13)
    probes = xy[:,None,:]+normals[:,None,:]*shifts[None,:,None]*scale
    def read(offset):
        pts = (probes + normals[:,None,:]*offset*scale).astype(np.float32)
        return cv2.remap(pigment,pts[:,:,0],pts[:,:,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    edge = np.linalg.norm(read(0.9)-read(-0.9),axis=2)*np.exp(-0.065*shifts**2)
    pull = shifts[edge.argmax(axis=1)]*np.clip(edge.max(axis=1)/24,0,1)
    padded = np.pad(pull,12,mode="wrap").astype(np.float32)[None,:]
    pull = cv2.GaussianBlur(padded,(19,1),3.0)[0,12:-12]
    return np.rint(xy+normals*pull[:,None]*scale).astype(np.int32)


def sculpt(name, reference_width, pieces):
    source = np.asarray(Image.open(ART / (name + ".webp")).convert("RGB"))
    h, w = source.shape[:2]
    scale = w / reference_width
    labels = np.zeros((h, w), np.uint8)
    pigment = blurred(source.astype(np.float32),0.7*scale)
    for i, (_, _, path) in enumerate(pieces, 1):
        cut = align_cut(outline(path,scale),pigment,scale)
        cv2.fillPoly(labels,[cut],i)

    # Height is measured in units of folded card, independent of bitmap resolution.
    y = np.arange(h, dtype=np.float32)[:,None]/h
    base = 4 + 40 * np.clip((y-0.42)/0.60,0,1)
    z = np.broadcast_to(base,(h,w)).copy()
    for i,(level,rounding,_) in enumerate(pieces,1):
        mask = (labels == i).astype(np.uint8)
        distance = cv2.distanceTransform(mask,cv2.DIST_L2,5) / scale
        face = level + rounding*(1 - np.exp(-distance/12))
        z[mask!=0] = face[mask!=0]
    z = blurred(cv2.medianBlur(z,5),0.70*scale)
    # A high, raking key light models the shoulder of each sheet and casts its
    # shadow onto the next one. No pigments are replaced or hue-mapped.
    smooth = blurred(z,1.35*scale)
    dy, dx = np.gradient(smooth)
    ndotl = np.clip((dx*0.46+dy*0.81)*scale, -5, 5)
    shoulder = 1 + 0.11*np.tanh(ndotl)
    shadow = np.zeros_like(z)
    for reach in (2,4,7,11,16,22,30,39,49):
        blocker = shift(z, reach*scale*0.50, reach*scale*0.83) - z - reach*0.96
        shadow = np.maximum(shadow,
            blurred(np.clip(blocker/(5+reach*0.13),0,1),scale*(1.25+reach*0.21)) * np.exp(-reach/43))
    paint = source.astype(np.float32)
    face = paint * (shoulder*(1-0.42*shadow))[...,None]
    # Show the dyed edges of the stacked sheets on the side away from the light.
    side_pigment = blurred(paint,3.5*scale)
    for offset in range(5,0,-1):
        sx,sy = scale*offset*0.43, scale*offset*0.85
        lip = np.clip((shift(z,sx,sy)-z-offset*4.4)/4,0,1)[...,None]
        cut = shift(side_pigment,sx+scale*1.12,sy+scale*2.15)
        fiber = 0.68 + 0.11*(1-offset/5)
        cut = cut*fiber + np.float32([246,224,184])*0.16
        face = face*(1-lip) + cut*lip
    result=Image.fromarray(np.uint8(np.clip(face,0,255)))
    result.save(ART/(name+"-relief.webp"),quality=92,method=5)
    # A compact height texture drives perspective in the existing weather shader.
    depth=Image.fromarray(np.uint8(np.clip(z*3.0,0,255)))
    depth.thumbnail((600,800),Image.Resampling.LANCZOS)
    depth.save(ART/(name+"-depth.webp"),lossless=True,method=5)


def sculpt_resident(path):
    """Fold each island of pigment, retaining the silhouette and painted face."""
    rgba = np.asarray(Image.open(path).convert("RGBA"))
    ink = rgba[:,:,:3].copy()
    alpha = rgba[:,:,3].astype(np.float32) / 255
    inside = np.uint8(alpha > 0.45)
    unit = max(ink.shape[:2]) / 250
    distance = cv2.distanceTransform(inside,cv2.DIST_L2,5) / unit

    # The palette classifies adjoining pieces of card. Only the original RGB is
    # used on the finished face, including the brushwork and translucent edges.
    lab = cv2.cvtColor(blurred(ink,1.4*unit), cv2.COLOR_RGB2LAB).astype(np.float32)
    samples = lab[inside!=0][::12].copy()
    criteria = (cv2.TERM_CRITERIA_MAX_ITER | cv2.TERM_CRITERIA_EPS, 32, 0.3)
    cv2.setRNGSeed(37)
    _,_,swatches = cv2.kmeans(samples,9,None,criteria,1,cv2.KMEANS_PP_CENTERS)
    error = np.full(inside.shape,np.inf,dtype=np.float32)
    labels = np.zeros_like(inside)
    for i,swatch in enumerate(swatches):
        diff = np.sum((lab-swatch)**2,axis=2)
        labels[diff < error] = i+1
        error = np.minimum(error,diff)
    labels[inside==0] = 0
    labels = cv2.medianBlur(labels,5)
    height = 19*(1-np.exp(-distance/14)) + inside*2.7
    for i,swatch in enumerate(swatches,1):
        mask = np.uint8(labels==i)
        seam = cv2.distanceTransform(mask,cv2.DIST_L2,5)/unit
        height += mask*(swatch[0]/255*2.9 + 4.7*(1-np.exp(-seam/4.5)))
    dy,dx = np.gradient(blurred(height,unit*1.65))
    nx,ny = dx*unit,dy*unit
    light = (0.54*nx + 0.76*ny + 1.0) / np.sqrt(1+nx*nx+ny*ny)
    intensity = 0.54 + 0.48*np.clip(light,-0.1,1.5)
    face = np.clip(ink*intensity[:,:,None],0,255)
    # A narrow, dyed side face follows the same deformation rig as the front.
    out_alpha = alpha.copy()
    out_rgb = face*alpha[:,:,None]
    for level in (0.46,0.75,1.0):
        sx,sy = unit*level*1.45,unit*level*2.25
        side = shift(alpha,sx,sy)*(1-out_alpha)
        dye = shift(ink,sx,sy)*0.52 + np.float32([237,216,180])*(0.32 if level<0.6 else 0.19)
        out_rgb += dye*side[:,:,None]
        out_alpha += side
    out_rgb /= np.maximum(out_alpha[:,:,None],0.0001)
    image = np.dstack((np.clip(out_rgb,0,255),out_alpha*255)).astype(np.uint8)
    Image.fromarray(image).save(ART/("paper-"+path.name),quality=94,alpha_quality=98,method=5)


if __name__ == "__main__":
    sculpt("skycommons",880,WIDE)
    sculpt("skycommons-tall",400,TALL)
    for original in sorted(ART.glob("*.webp")):
        if not original.name.startswith(("skycommons","paper-")):
            sculpt_resident(original)
