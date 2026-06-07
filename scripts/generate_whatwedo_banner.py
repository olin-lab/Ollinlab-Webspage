"""
Typo Flow generator for What We Do section — left-weighted, violet/indigo palette.
"""

import numpy as np
from PIL import Image, ImageFont, ImageDraw
import os

W = 3840
H = 1400
N = 150_000
COUNT_LIMIT = 3000
BG = (252, 250, 255)


def smooth_noise(w, h, seed=0):
    rng = np.random.RandomState(seed)
    result = np.zeros((h, w), dtype=np.float32)
    for o in range(4):
        freq = 6 * (2 ** o)
        amp = 1.0 / (1.3 ** o)
        grid = rng.randn(freq + 1, freq + 1).astype(np.float32)
        grid_img = Image.fromarray(grid)
        smooth = grid_img.resize((w, h), Image.BICUBIC)
        result += np.array(smooth, dtype=np.float32) * amp
    mx = np.abs(result).max()
    if mx > 0:
        result /= mx
    return result


def get_text_points(text, font_size, x_center, y_center, max_pts=2000):
    tmp = Image.new("L", (W, H), 0)
    draw = ImageDraw.Draw(tmp)
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", font_size)
    except (OSError, IOError):
        font = ImageFont.load_default()
    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.text((int(x_center - tw/2), int(y_center - th/2)), text, fill=255, font=font)
    arr = np.array(tmp)
    padded = np.pad(arr, 1, mode='constant')
    edges = (arr > 128) & (
        (padded[:-2, 1:-1] < 128) | (padded[2:, 1:-1] < 128) |
        (padded[1:-1, :-2] < 128) | (padded[1:-1, 2:] < 128)
    )
    ys, xs = np.where(edges)
    if len(xs) > int(max_pts):
        idx = np.linspace(0, len(xs)-1, max_pts, dtype=int)
        xs, ys = xs[idx], ys[idx]
    return xs.astype(np.float64), ys.astype(np.float64)


def trace_particles(vx, vy, px, py, n_steps):
    """Vectorized: advance ALL particles simultaneously each step."""
    count = np.zeros((W, H), dtype=np.float64)
    x = px.copy()
    y = py.copy()
    alive = np.ones(len(x), dtype=bool)

    for i in range(n_steps):
        xi = x.astype(int)
        yi = y.astype(int)
        oob = (xi < 0) | (xi >= W) | (yi < 0) | (yi >= H)
        alive &= ~oob
        if not alive.any():
            break

        xi_a = xi[alive]
        yi_a = yi[alive]
        weight = 1.0 - float(i) / n_steps

        np.add.at(count, (xi_a, yi_a), weight)

        x[alive] += 0.1 * vx[yi_a, xi_a]
        y[alive] += 0.1 * vy[yi_a, xi_a]

    return count


def colorize(count, max_val):
    c = np.minimum(count, max_val)
    mask = c > 0
    p = np.zeros_like(c)
    p[mask] = np.sqrt(c[mask] / max_val)

    # Violet/indigo palette on near-white (HSB: hue ~190-210 in 0-255 range = purple/violet)
    bg_h, bg_s, bg_b = 185.0, 6.0, 252.0
    h_arr = np.where(mask, np.clip(185.0 + 25.0 * np.sqrt(p), 180.0, 215.0), bg_h)
    s_arr = np.where(mask, np.minimum(bg_s + 500.0 * p, 255.0), bg_s)
    b_arr = np.where(mask, np.maximum(bg_b - 260.0 * p, 0.0), bg_b)

    h_n, s_n, b_n = h_arr/255, s_arr/255, b_arr/255
    i_arr = (h_n * 6).astype(int) % 6
    f_arr = (h_n * 6) - np.floor(h_n * 6)
    pp = b_n * (1 - s_n)
    q = b_n * (1 - s_n * f_arr)
    t = b_n * (1 - s_n * (1 - f_arr))

    r = np.zeros_like(c); g = np.zeros_like(c); bl = np.zeros_like(c)
    for iv in range(6):
        m = i_arr == iv
        if iv==0: r[m]=b_n[m]; g[m]=t[m]; bl[m]=pp[m]
        elif iv==1: r[m]=q[m]; g[m]=b_n[m]; bl[m]=pp[m]
        elif iv==2: r[m]=pp[m]; g[m]=b_n[m]; bl[m]=t[m]
        elif iv==3: r[m]=pp[m]; g[m]=q[m]; bl[m]=b_n[m]
        elif iv==4: r[m]=t[m]; g[m]=pp[m]; bl[m]=b_n[m]
        else: r[m]=b_n[m]; g[m]=pp[m]; bl[m]=q[m]

    rgb = np.stack([(r*255).astype(np.uint8),(g*255).astype(np.uint8),(bl*255).astype(np.uint8)], axis=-1)
    return Image.fromarray(np.transpose(rgb, (1,0,2)), "RGB")


if __name__ == "__main__":
    print("Flow field...", flush=True)
    vx = smooth_noise(W, H, seed=73)
    vy = smooth_noise(W, H, seed=211)

    print("Typo Flow (left-weighted, violet)...", flush=True)
    count = np.zeros((W, H), dtype=np.float64)

    texts = [
        # Left-weighted — large elements on the left side
        ("CFDI", 600, int(W * 0.18), H//2 - 50),
        ("RFC", 450, int(W * 0.12), H//2 + 250),
        ("SAT", 350, int(W * 0.25), 200),
        ("IVA", 300, int(W * 0.08), H - 250),
        # Mid-left supporting
        ("xml", 200, int(W * 0.30), H//2 + 100),
        ("4.0", 250, int(W * 0.22), H - 150),
        ("pdf", 180, int(W * 0.15), 120),
        # Center sparse
        ("$", 400, int(W * 0.42), H//2),
        ("%", 250, int(W * 0.50), 250),
        # Right — light/sparse
        ("MXN", 200, int(W * 0.65), H//2 - 100),
        (".", 350, int(W * 0.75), H//2 + 200),
        ("0", 180, int(W * 0.80), 300),
    ]
    for text, sz, xc, yc in texts:
        px, py = get_text_points(text, sz, xc, yc)
        print(f"  '{text}': {len(px)} pts", flush=True)
        count += trace_particles(vx, vy, px, py, N)

    max_val = min(count.max(), COUNT_LIMIT)
    print(f"  max={max_val:.0f}", flush=True)

    print("Colorize...", flush=True)
    img = colorize(count, max_val)

    out = os.path.join(os.path.dirname(__file__), "..", "public", "images", "typo-flow-whatwedo.png")
    img.save(out, "PNG")
    print(f"Done: {out}")
