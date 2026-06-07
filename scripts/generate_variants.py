"""Generate multiple marble banner variants — same blue palette, different generation params."""

import numpy as np
from PIL import Image

WIDTH, HEIGHT = 2400, 1200


def fade(t):
    return t * t * t * (t * (t * 6 - 15) + 10)


def lerp(a, b, t):
    return a + t * (b - a)


class PerlinNoise:
    def __init__(self, seed=0):
        rng = np.random.default_rng(seed)
        self.perm = np.arange(256, dtype=int)
        rng.shuffle(self.perm)
        self.perm = np.tile(self.perm, 2)
        angles = rng.random(256) * 2 * np.pi
        self.grads = np.column_stack([np.cos(angles), np.sin(angles)])

    def __call__(self, x, y):
        xi = x.astype(int) & 255
        yi = y.astype(int) & 255
        xf = x - np.floor(x)
        yf = y - np.floor(y)
        u = fade(xf)
        v = fade(yf)

        def grad_dot(ix, iy, dx, dy):
            idx = self.perm[self.perm[ix] + iy] & 255
            g = self.grads[idx]
            return g[..., 0] * dx + g[..., 1] * dy

        n00 = grad_dot(xi, yi, xf, yf)
        n10 = grad_dot(xi + 1, yi, xf - 1, yf)
        n01 = grad_dot(xi, yi + 1, xf, yf - 1)
        n11 = grad_dot(xi + 1, yi + 1, xf - 1, yf - 1)
        x1 = lerp(n00, n10, u)
        x2 = lerp(n01, n11, u)
        return lerp(x1, x2, v)


def fbm(noise, x, y, octaves=6, lacunarity=2.0, gain=0.5):
    value = np.zeros_like(x)
    amplitude = 1.0
    frequency = 1.0
    for _ in range(octaves):
        value += amplitude * noise(x * frequency, y * frequency)
        amplitude *= gain
        frequency *= lacunarity
    return value


def domain_warp(noise, x, y, strength=1.5, iterations=3):
    wx, wy = x.copy(), y.copy()
    for i in range(iterations):
        s = strength / (1 + i * 0.5)
        ox = fbm(noise, wx, wy, octaves=5) * s
        oy = fbm(noise, wx + 5.2, wy + 1.3, octaves=5) * s
        wx = x + ox
        wy = y + oy
    return wx, wy


def colorize(combined, colors):
    t = combined * (len(colors) - 1)
    idx = np.clip(t.astype(int), 0, len(colors) - 2)
    frac = t - idx
    r = np.zeros_like(combined)
    g = np.zeros_like(combined)
    b = np.zeros_like(combined)
    for i in range(len(colors) - 1):
        mask = idx == i
        f = frac[mask]
        r[mask] = lerp(colors[i, 0], colors[i + 1, 0], f)
        g[mask] = lerp(colors[i, 1], colors[i + 1, 1], f)
        b[mask] = lerp(colors[i, 2], colors[i + 1, 2], f)
    return np.stack([
        np.clip(r, 0, 255).astype(np.uint8),
        np.clip(g, 0, 255).astype(np.uint8),
        np.clip(b, 0, 255).astype(np.uint8),
    ], axis=-1)


BLUE_PALETTE = np.array([
    [10, 20, 35],
    [18, 40, 58],
    [35, 70, 90],
    [70, 115, 130],
    [120, 160, 165],
    [165, 195, 190],
    [195, 215, 210],
    [210, 225, 220],
], dtype=np.float64)


VARIANTS = {
    # V1: Tight swirls, high detail — more turbulent
    "v1": {"seed": 101, "scale": 5.5, "warp_strength": 3.2, "warp_iter": 4, "octaves": 8, "gain": 0.4, "mix": (0.5, 0.3, 0.2)},
    # V2: Soft, large flowing shapes — calmer
    "v2": {"seed": 200, "scale": 2.5, "warp_strength": 1.2, "warp_iter": 2, "octaves": 5, "gain": 0.55, "mix": (0.7, 0.2, 0.1)},
    # V3: Medium scale, strong warp — dramatic folds
    "v3": {"seed": 314, "scale": 3.8, "warp_strength": 3.5, "warp_iter": 5, "octaves": 6, "gain": 0.5, "mix": (0.55, 0.25, 0.2)},
    # V4: Very zoomed in, gentle — abstract clouds
    "v4": {"seed": 777, "scale": 2.0, "warp_strength": 1.8, "warp_iter": 3, "octaves": 4, "gain": 0.6, "mix": (0.65, 0.2, 0.15)},
    # V5: Fine grain, extreme warp — ink in water
    "v5": {"seed": 555, "scale": 6.0, "warp_strength": 2.5, "warp_iter": 4, "octaves": 9, "gain": 0.38, "mix": (0.45, 0.35, 0.2)},
}


def generate(name, cfg):
    noise1 = PerlinNoise(seed=cfg["seed"])
    noise2 = PerlinNoise(seed=cfg["seed"] + 7)
    noise3 = PerlinNoise(seed=cfg["seed"] + 13)

    y_coords, x_coords = np.mgrid[0:HEIGHT, 0:WIDTH]
    x = x_coords.astype(float) / HEIGHT * cfg["scale"]
    y = y_coords.astype(float) / HEIGHT * cfg["scale"]

    wx, wy = domain_warp(noise1, x, y, strength=cfg["warp_strength"], iterations=cfg["warp_iter"])

    v1 = fbm(noise1, wx, wy, octaves=cfg["octaves"], gain=cfg["gain"])
    v2 = fbm(noise2, wx * 1.5 + 3.7, wy * 1.5 + 8.1, octaves=5, gain=0.5)
    v3 = fbm(noise3, wx * 0.8 - 2.1, wy * 0.8 + 4.3, octaves=4, gain=0.55)

    m = cfg["mix"]
    combined = v1 * m[0] + v2 * m[1] + v3 * m[2]
    combined = (combined - combined.min()) / (combined.max() - combined.min())

    img_array = colorize(combined, BLUE_PALETTE)
    img = Image.fromarray(img_array)
    path = f"public/images/banner-{name}.png"
    img.save(path, optimize=True)
    print(f"  -> {path}")


def main():
    for name, cfg in VARIANTS.items():
        print(f"Generating {name}...")
        generate(name, cfg)
    print("Done! 5 variants generated.")


if __name__ == "__main__":
    main()
