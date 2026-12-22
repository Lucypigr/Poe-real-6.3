"""Capture 36 skill animations from a running build. Set BASE to its root URL."""

import os
from pathlib import Path
import subprocess
import sys

from PIL import Image, ImageDraw


SAMPLE = [12, 16, 20, 22, 21, 24, 29, 33, 34]
ALL = range(36)
GROUPS = [('sample31', SAMPLE), ('pages31', [k for k in ALL if k not in SAMPLE])]
FRAMES = 12  # SURVEY mode in folio.mjs


def capture(tag, ids):
    subprocess.run(
        ['node', 'scripts/folio.mjs', tag, *map(str, ids)],
        env=dict(os.environ, SURVEY='1'),
        check=True,
    )


def film(tag, ids):
    folder = Path('evidence') / tag
    out = Path('docs/m031') / tag
    thumb = Image.new('RGB', (4 * 264, len(ids) * 150), '#101219')
    draw = ImageDraw.Draw(thumb)
    for row, skill in enumerate(ids):
        for column, frame in enumerate([0, 2, 4, 7]):
            with Image.open(folder / f'{row * FRAMES + frame:03}.jpg') as image:
                thumb.paste(image.resize((262, 148)), (column * 264, row * 150))
        draw.text((5, 150 * row + 4), str(skill), fill='white',
                  stroke_width=1, stroke_fill='black')
    thumb.save(out.with_suffix('.jpg'), quality=92)
    subprocess.run([
        'ffmpeg', '-v', 'error', '-threads', '2', '-y', '-framerate', '6',
        '-i', str(folder / '%03d.jpg'), '-frames:v', str(FRAMES * len(ids)),
        '-vcodec', 'libx264', '-threads', '2', '-pix_fmt', 'yuv420p', '-crf', '17',
        '-movflags', '+faststart', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2',
        str(out.with_suffix('.mp4')),
    ], check=True)


def assemble():
    out = Path('evidence/skills31')
    out.mkdir(exist_ok=True)
    for folder, ids in GROUPS:
        for index, skill in enumerate(ids):
            for step in range(FRAMES):
                frame = Path('evidence') / folder / f'{FRAMES * index + step:03}.jpg'
                with Image.open(frame) as image:
                    image.verify()
                (out / f'{FRAMES * skill + step:03}.jpg').write_bytes(frame.read_bytes())


if __name__ == '__main__':
    if '--encode-only' not in sys.argv:
        for name, skills in GROUPS:
            capture(name, skills)
    assemble()
    film('sample31', SAMPLE)
    film('skills31', ALL)
