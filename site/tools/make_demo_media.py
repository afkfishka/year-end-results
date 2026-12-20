"""Generate a tiny fictional motion loop for the prototype's Telegram-style circle.

No imported Telegram media are used. Needs numpy, pillow and ffmpeg on PATH.
"""

from __future__ import annotations

import math
from pathlib import Path
import subprocess

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


TARGET = Path(__file__).resolve().parents[1] / "public" / "media"
SIZE = 384
FRAMES = 144
FPS = 24


def make_frame(index: int) -> Image.Image:
    t = index / FRAMES * 2 * math.pi
    y, x = np.mgrid[0:SIZE, 0:SIZE]
    nx = (x - SIZE / 2) / (SIZE / 2)
    ny = (y - SIZE / 2) / (SIZE / 2)
    dist = np.sqrt(nx * nx + ny * ny)

    base = np.zeros((SIZE, SIZE, 3), dtype=np.float32)
    base[:] = [31, 26, 82]
    a = np.exp(-((nx - 0.28 * math.cos(t)) ** 2 + (ny - 0.28 * math.sin(t)) ** 2) / 0.23)
    b = np.exp(-((nx + 0.48 * math.cos(t + 0.9)) ** 2 + (ny - 0.4 * math.sin(t + 0.9)) ** 2) / 0.20)
    c = np.exp(-((nx - 0.4 * math.sin(t + 1.9)) ** 2 + (ny + 0.5 * math.cos(t + 1.9)) ** 2) / 0.27)
    base += a[..., None] * np.array([185, 64, 112], dtype=np.float32)
    base += b[..., None] * np.array([74, 106, 164], dtype=np.float32)
    base += c[..., None] * np.array([136, 92, 82], dtype=np.float32)
    base += ((1 - np.clip(dist, 0, 1)) * 27)[..., None]
    frame = Image.fromarray(np.uint8(np.clip(base, 0, 255)), mode="RGB")
    glow = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    d = ImageDraw.Draw(glow, "RGBA")
    for i in range(16):
        angle = i * 2.4 + t * (0.25 + 0.1 * (i % 3))
        radius = 30 + 8.5 * i
        px = SIZE / 2 + radius * math.cos(angle)
        py = SIZE / 2 + radius * math.sin(angle)
        size = 4 + (i % 5) * 1.7
        tone = (255, 202, 180, 90) if i % 2 else (225, 238, 255, 110)
        d.ellipse((px - size * 2, py - size * 2, px + size * 2, py + size * 2), fill=tone)
    frame = Image.alpha_composite(frame.convert("RGBA"), glow.filter(ImageFilter.GaussianBlur(12)))
    crisp = ImageDraw.Draw(frame, "RGBA")
    for i in range(12):
        angle = i * 2.4 + t * 0.3
        radius = 40 + i * 12
        px = SIZE / 2 + math.cos(angle) * radius
        py = SIZE / 2 + math.sin(angle) * radius
        size = 1.7 + 1.2 * math.sin(t * 2 + i)
        crisp.ellipse((px - size, py - size, px + size, py + size), fill=(255, 246, 235, 190))

    # A quiet luminous orbit to echo the two-lines metaphor.
    for radius, color, width in [(118, (249, 186, 218, 180), 3), (91, (224, 253, 197, 130), 2)]:
        wobble = 6 * math.sin(t * 0.8)
        crisp.arc((SIZE / 2 - radius, SIZE / 2 - radius * 0.7 + wobble,
                   SIZE / 2 + radius, SIZE / 2 + radius * 0.7 + wobble),
                  start=25 + math.degrees(t) * 0.2, end=310 + math.degrees(t) * 0.2,
                  fill=color, width=width)
    return frame.convert("RGB")


def main() -> None:
    TARGET.mkdir(parents=True, exist_ok=True)
    first = make_frame(0)
    first.save(TARGET / "demo-poster.jpg", quality=89)
    command = [
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pixel_format", "rgb24",
        "-video_size", f"{SIZE}x{SIZE}", "-framerate", str(FPS), "-i", "-", "-an", "-c:v", "libx264",
        "-pix_fmt", "yuv420p", "-crf", "24", "-movflags", "+faststart", str(TARGET / "demo-orbit.mp4"),
    ]
    process = subprocess.Popen(command, stdin=subprocess.PIPE)
    assert process.stdin is not None
    try:
        for i in range(FRAMES):
            process.stdin.write(make_frame(i).tobytes())
    finally:
        process.stdin.close()
    code = process.wait()
    if code:
        raise RuntimeError(f"ffmpeg exited with {code}")
    print(f"Created synthetic video and poster in: {TARGET}")


if __name__ == "__main__":
    main()
