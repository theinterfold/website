"""Render the Use Cases hero: stippled streams converging on one shared point.

Same drawing language as the other heroes — stochastic dark dots on a flat
ground, density carrying the form. Several separate streams (private inputs)
enter from the edges and thin out as they meet; where they meet sits one dense
orb (the shared outcome), and a single stream leaves it.

Each size is rendered natively rather than downscaled, so the dots stay crisp.
Deterministic: the same seed gives the same image.

    python3 scripts/generate-use-cases-hero.py
"""
from pathlib import Path
import math
import random

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[1] / "src/imports/Desktop"
BASE_W, BASE_H = 1672, 941
WIDTHS = (768, 1440, 1672)
GROUND = (217, 252, 232)  # #d9fce8
INK = (18, 23, 24)  # #121718
SEED = 7

# Everything below is in base (1672-wide) pixels.
FOCUS = (1040, 470)
ORB_R = 104

# (start x, start y, half-width at the edge, half-width at the focus)
INPUTS = [
    (-60, 20, 118, 16),
    (-60, 330, 86, 12),
    (-60, 660, 130, 18),
    (-60, 1000, 100, 14),
    (430, -60, 74, 12),
    (640, 1010, 64, 10),
]
OUTPUT = (1740, 500, 96, 40)


def smoothstep(edge0, edge1, x):
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3 - 2 * t)


def band(px, py, sx, sy, w_edge, w_focus):
    """Density of one stream: dark where it enters, fading toward the focus."""
    fx, fy = FOCUS
    dx, dy = fx - sx, fy - sy
    length = math.hypot(dx, dy)
    ux, uy = dx / length, dy / length
    rx, ry = px - sx, py - sy
    t = (rx * ux + ry * uy) / length
    if t < -0.05 or t > 1.0:
        return 0.0
    s = -rx * uy + ry * ux
    half = w_edge + (w_focus - w_edge) * max(0.0, t)
    edge = 1.0 - smoothstep(0.7, 1.0, abs(s) / half)
    if edge <= 0:
        return 0.0
    along = (1.0 - max(0.0, t)) ** 0.9
    # One side of each stream sits darker, which gives it a face.
    across = 0.55 + 0.45 * (s / half + 1) / 2
    return edge * along * across


def orb(px, py):
    """The shared outcome: a clear orb held inside a dense halo, as on the
    homepage hero, so the meeting point reads as light rather than mass."""
    fx, fy = FOCUS
    d = math.hypot(px - fx, py - fy)
    if d <= ORB_R:
        # A thin shaded rim on the lower right gives it a little volume.
        lx, ly = (px - fx) / ORB_R, (py - fy) / ORB_R
        rim = smoothstep(0.78, 1.0, d / ORB_R) * (0.5 + 0.5 * max(0.0, (lx + ly) / 1.4))
        return 0.5 * rim
    return 0.92 * math.exp(-((d - ORB_R) / (ORB_R * 1.15)) ** 1.6)


def clear(px, py):
    """1 inside the orb, so nothing else draws over it."""
    fx, fy = FOCUS
    return 1.0 - smoothstep(ORB_R * 0.9, ORB_R * 1.0, math.hypot(px - fx, py - fy))


def density(px, py):
    keep = 1.0 - 0.02  # a faint grain across the whole ground
    for sx, sy, w0, w1 in INPUTS:
        keep *= 1.0 - band(px, py, sx, sy, w0, w1)
    ox, oy, w0, w1 = OUTPUT
    keep *= 1.0 - band(px, py, ox, oy, w0, w1)
    inside = clear(px, py)
    streams = (1.0 - keep) * (1.0 - inside)
    return 1.0 - (1.0 - streams) * (1.0 - orb(px, py))


def render(width):
    scale = width / BASE_W
    height = round(BASE_H * scale)
    # Supersample 2x, then reduce once: soft dot edges without blurring them
    # into grey the way a big downscale would.
    ss = 2
    img = Image.new("RGB", (width * ss, height * ss), GROUND)
    draw = ImageDraw.Draw(img)
    rng = random.Random(SEED)
    cell = 2.5 * scale  # one candidate dot per cell, in output pixels
    radius = max(0.5, 0.95 * scale) * ss
    cols, rows = int(width / cell) + 1, int(height / cell) + 1
    for row in range(rows):
        for col in range(cols):
            x = (col + rng.random()) * cell
            y = (row + rng.random()) * cell
            if rng.random() < density(x / scale, y / scale):
                cx, cy = x * ss, y * ss
                draw.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), fill=INK)
    img = img.resize((width, height), Image.LANCZOS)
    path = OUT / f"the-interfold-use-cases-hero-{width}.webp"
    img.save(path, "WEBP", quality=82, method=6)
    print(f"{path.name}: {width}x{height}, {path.stat().st_size // 1024} KB")


if __name__ == "__main__":
    for w in WIDTHS:
        render(w)
