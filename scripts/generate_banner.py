"""Generate flowing silk/thread banner — blue palette on white, dense layered curves."""

import numpy as np
from PIL import Image, ImageDraw

WIDTH, HEIGHT = 2400, 1200
SEED = 42
NUM_PARTICLES = 25000
STEPS = 300
STEP_SIZE = 2.0


class PerlinNoise:
    def __init__(self, seed=0):
        rng = np.random.default_rng(seed)
        self.perm = np.arange(256, dtype=int)
        rng.shuffle(self.perm)
        self.perm = np.tile(self.perm, 2)
        angles = rng.random(256) * 2 * np.pi
        self.grads = np.column_stack([np.cos(angles), np.sin(angles)])

    def __call__(self, x, y):
        xi = int(x) & 255
        yi = int(y) & 255
        xf = x - np.floor(x)
        yf = y - np.floor(y)
        u = xf * xf * xf * (xf * (xf * 6 - 15) + 10)
        v = yf * yf * yf * (yf * (yf * 6 - 15) + 10)

        def dot(ix, iy, dx, dy):
            idx = self.perm[self.perm[ix] + iy] & 255
            return self.grads[idx, 0] * dx + self.grads[idx, 1] * dy

        n00 = dot(xi, yi, xf, yf)
        n10 = dot(xi + 1, yi, xf - 1, yf)
        n01 = dot(xi, yi + 1, xf, yf - 1)
        n11 = dot(xi + 1, yi + 1, xf - 1, yf - 1)
        x1 = n00 + u * (n10 - n00)
        x2 = n01 + u * (n11 - n01)
        return x1 + v * (x2 - x1)


def flow_angle(noises, x, y):
    """Multi-octave flow field."""
    s = 0.002
    a = noises[0](x * s, y * s) * 4.0
    a += noises[1](x * s * 2.3 + 5.3, y * s * 2.3 + 8.7) * 2.0
    a += noises[2](x * s * 0.7 - 3.1, y * s * 0.7 + 2.4) * 1.5
    return a * np.pi


def generate():
    rng = np.random.default_rng(SEED)
    noises = [PerlinNoise(seed=SEED + i * 17) for i in range(4)]

    # Use numpy array for accumulation — RGB float channels
    canvas_r = np.zeros((HEIGHT, WIDTH), dtype=np.float64)
    canvas_g = np.zeros((HEIGHT, WIDTH), dtype=np.float64)
    canvas_b = np.zeros((HEIGHT, WIDTH), dtype=np.float64)
    canvas_a = np.zeros((HEIGHT, WIDTH), dtype=np.float64)

    # Blue palette
    colors = [
        (5, 25, 55),
        (10, 40, 80),
        (20, 60, 105),
        (30, 80, 130),
        (45, 105, 155),
        (70, 135, 170),
        (100, 160, 190),
        (15, 45, 75),
        (25, 65, 100),
        (55, 120, 160),
        (8, 35, 65),
        (35, 90, 140),
    ]

    # Spawn particles — some clustered in interesting regions
    px_all = rng.random(NUM_PARTICLES) * WIDTH
    py_all = rng.random(NUM_PARTICLES) * HEIGHT

    # Add cluster centers for density variation
    n_clusters = 6
    cx = rng.random(n_clusters) * WIDTH
    cy = rng.random(n_clusters) * HEIGHT
    extra = NUM_PARTICLES // 3
    for i in range(extra):
        ci = rng.integers(n_clusters)
        px_all = np.append(px_all, cx[ci] + rng.normal() * WIDTH * 0.15)
        py_all = np.append(py_all, cy[ci] + rng.normal() * HEIGHT * 0.15)

    total = len(px_all)
    print(f"Tracing {total} particles x {STEPS} steps...")

    for p in range(total):
        x, y = px_all[p], py_all[p]
        color = colors[rng.integers(len(colors))]
        alpha = rng.uniform(0.008, 0.04)  # per-pixel contribution

        for s in range(STEPS):
            if x < 0 or x >= WIDTH or y < 0 or y >= HEIGHT:
                break

            ix, iy = int(x), int(y)
            canvas_r[iy, ix] += color[0] * alpha
            canvas_g[iy, ix] += color[1] * alpha
            canvas_b[iy, ix] += color[2] * alpha
            canvas_a[iy, ix] += alpha

            angle = flow_angle(noises, x, y)
            curl = noises[3](x * 0.003 + p * 0.001, y * 0.003) * 0.6
            angle += curl

            x += np.cos(angle) * STEP_SIZE
            y += np.sin(angle) * STEP_SIZE

        if p % 5000 == 0:
            print(f"  {p}/{total}")

    print("Compositing...")

    # Composite: blend accumulated color over white
    white = 255.0
    out_r = white * (1 - np.minimum(canvas_a, 1)) + canvas_r
    out_g = white * (1 - np.minimum(canvas_a, 1)) + canvas_g
    out_b = white * (1 - np.minimum(canvas_a, 1)) + canvas_b

    img_array = np.stack([
        np.clip(out_r, 0, 255).astype(np.uint8),
        np.clip(out_g, 0, 255).astype(np.uint8),
        np.clip(out_b, 0, 255).astype(np.uint8),
    ], axis=-1)

    img = Image.fromarray(img_array)
    out_path = "public/images/banner-marble.png"
    img.save(out_path, optimize=True)
    print(f"Saved {out_path} ({WIDTH}x{HEIGHT})")


if __name__ == "__main__":
    generate()
