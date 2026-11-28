from argparse import ArgumentParser
from collections import deque
from pathlib import Path
from statistics import median
import json

from PIL import Image


SOURCE = Path(__file__).resolve().parent
PUBLIC = SOURCE.parents[1] / 'public' / 'assets' / 'wardrobe-style'
CELL = 128  # Twice the 64-pixel logical frame expected by the client.
BASELINE = 120  # Leave eight transparent pixels below the grounded foot.
SOURCE_ALPHA = 96  # Exclude very faint residue from ImageGen's transparent background.
COLORS = 160  # Enough shades for small eye, metal and cloth accents in the approved designs.


def read(path):
    with Image.open(path) as image:
        return image.convert('RGBA')


def gutters(alpha, count, length, horizontal, margin_ratio):
    projection = alpha.resize((length, 1) if horizontal else (1, length), Image.Resampling.BOX).tobytes()
    edges = [0]
    for part in range(1, count):
        center = round(length * part / count)
        margin = round(length / count * margin_ratio)
        edges.append(min(range(center - margin, center + margin + 1),
                         key=lambda x: (sum(projection[x - 2:x + 3]), abs(x - center))))
    return edges + [length]


def visible_components(image):
    alpha = image.getchannel('A')
    width, height = alpha.size
    marked = bytearray(alpha.point(lambda value: int(value >= SOURCE_ALPHA)).tobytes())
    components = []
    for index, visible in enumerate(marked):
        if not visible:
            continue
        marked[index] = 0
        pending = deque([index])
        component = [index]
        while pending:
            index = pending.popleft()
            x, y = index % width, index // width
            for ny in range(max(0, y - 1), min(height, y + 2)):
                for nx in range(max(0, x - 1), min(width, x + 2)):
                    neighbor = nx + ny * width
                    if marked[neighbor]:
                        marked[neighbor] = 0
                        pending.append(neighbor)
                        component.append(neighbor)
        components.append(component)
    largest = max(map(len, components), default=0)
    if largest < 300:
        raise ValueError('Source cell does not contain a complete pose')
    opaque = bytearray(len(marked))
    # Keep detached props, but drop specks that occupy less than 1.2% of the actor body.
    for component in components:
        if len(component) >= max(40, largest * .012):
            for index in component:
                opaque[index] = 255
    mask = Image.frombytes('L', image.size, bytes(opaque))
    image.putalpha(mask)
    return image.crop(mask.getbbox())


def sheet(path, rows, columns=4, fixed_edges=None):
    image = read(path)
    alpha = image.getchannel('A').point(lambda value: 255 if value >= SOURCE_ALPHA else 0)
    ys = gutters(alpha, rows, image.height, False, .20)
    poses = []
    for first, last in zip(ys, ys[1:]):
        row = image.crop((0, first, image.width, last))
        xs = fixed_edges or gutters(alpha.crop((0, first, image.width, last)), columns, image.width, True, .40)
        poses.append([visible_components(row.crop((left, 0, right, row.height)))
                      for left, right in zip(xs, xs[1:])])
    return poses


def palette_for(frames):
    colors = [pixel[:3] for frame in frames for pixel in frame.get_flattened_data()[::3] if pixel[3]]
    swatches = Image.new('RGB', (len(colors), 1))
    swatches.putdata(colors)
    return swatches.quantize(colors=COLORS, method=Image.Quantize.MEDIANCUT)


def resize(image, factor):
    return image.resize((round(factor * image.width), round(factor * image.height)), Image.Resampling.LANCZOS)


def repair_walk(walk, repairs):
    for column, repair in repairs.items():
        facing = int(column)
        grid = repair.get('grid', [2, 2])
        poses = [frame for row in sheet(SOURCE / 'motion' / repair['file'], grid[0], grid[1]) for frame in row]
        selected = [poses[index] for index in repair['cells'].values()]
        height = median(phase[facing].height for phase in walk)
        scale = height / median(pose.height for pose in selected)
        for row, index in repair['cells'].items():
            walk[int(row)][facing] = resize(poses[index], scale)


def pack(slug, spec):
    reference = sheet(SOURCE / 'references' / f'{slug}.png', spec.get('reference_rows', 1),
                      fixed_edges=spec.get('reference_edges'))
    idle = reference[0]
    motion = SOURCE / 'motion'
    walk_path = PUBLIC / 'innkeeper-walk.png' if slug == 'marta' else motion / f'{slug}-walk.png'
    walk = sheet(walk_path, 4)
    repair_walk(walk, spec.get('repairs', {}))
    action = sheet(motion / f'{slug}-action.png', spec.get('action_rows', 3))
    resting = action[2] if len(action) == 3 else reference[-1] if slug == 'marta' else idle
    atlas = Image.new('RGBA', (CELL * 4, CELL * 8))
    palette = palette_for(idle)
    target = spec.get('height', 97)
    idle_scale = target / median(frame.height for frame in idle)
    walk_scale = target / median(frame.height for row in walk for frame in row)
    action_scale = target / median(frame.height for row in action[:2] for frame in row)
    for row, frames in enumerate([idle, *walk, *action[:2], resting]):
        scale = idle_scale if row == 0 or (row == 7 and len(action) == 2) else walk_scale if row < 5 else action_scale
        for col, frame in enumerate(frames):
            # Preserve shared scale, but reserve a gutter around large work props and boss attacks.
            sprite = resize(frame, min(scale, (CELL - 10) / frame.width, (BASELINE - 3) / frame.height))
            packed = sprite.convert('RGB').quantize(palette=palette, dither=Image.Dither.NONE).convert('RGBA')
            packed.putalpha(sprite.getchannel('A').point(lambda x: 0 if x < 64 else 255))
            # Only the deliberately airborne toad poses leave the stationary ground anchor.
            hop = {2: 8, 3: 12}.get(row, 0) if slug == 'bog-toad' else 0
            atlas.alpha_composite(packed, (col * CELL + (CELL - sprite.width) // 2,
                                           row * CELL + BASELINE - sprite.height - hop))
    return atlas


if __name__ == '__main__':
    specs = json.loads((SOURCE / 'packing.json').read_text(encoding='utf-8'))
    parser = ArgumentParser(description='Pack art with one palette per actor and calibrated foot anchors.')
    parser.add_argument('actors', nargs='*', default=list(specs))
    parser.add_argument('--output', type=Path, default=PUBLIC / 'directional')
    arguments = parser.parse_args()
    arguments.output.mkdir(parents=True, exist_ok=True)
    for slug in arguments.actors:
        pack(slug, specs[slug]).save(arguments.output / f'{slug}.png', optimize=True)
        print(f'Packed {slug}', flush=True)
