export async function packClassModel({ name, model, sources }) {
  // The renderer uses 64 px cells at 2x. Keep three logical pixels under the boots.
  const layout = { cell: 128, center: 64, ground: 122, safeGutter: 4, portrait: 96 };
  // ImageGen leaves nearly transparent traces around otherwise isolated figures.
  const fringeAlpha = 32;
  // Browser image buffers interleave RGBA, with alpha in the last channel.
  const rgba = { channels: 4, alpha: 3 };
  const facings = ['down', 'up', 'left', 'right'];
  const rows = { standing: [0], walk: [1, 2, 3, 4, 8, 9], action: [5, 6, 7] };
  const rowCount = Object.values(rows).flat().length;
  const output = document.createElement('canvas');
  output.width = facings.length * layout.cell;
  output.height = rowCount * layout.cell;
  const atlas = output.getContext('2d');
  atlas.imageSmoothingEnabled = false;
  const images = new Map();

  for (const [file, data] of Object.entries(sources)) {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    images.set(file, image);
  }

  function crop({ file, rect, flip }) {
    const source = images.get(file);
    const [left, top, width, height] = rect;

    if (
      !source ||
      !rect.every(Number.isInteger) ||
      left < 0 ||
      top < 0 ||
      width <= 0 ||
      height <= 0 ||
      left + width > source.width ||
      top + height > source.height
    ) {
      throw new Error(`${name}: invalid crop in ${file} at ${rect}`);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (flip) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(source, left, top, width, height, 0, 0, width, height);
    const pixels = ctx.getImageData(0, 0, width, height);

    for (let i = rgba.alpha; i < pixels.data.length; i += rgba.channels) {
      if (pixels.data[i] < fringeAlpha) {
        pixels.data[i] = 0;
      }
    }

    ctx.putImageData(pixels, 0, 0);

    return canvas;
  }

  const frames = [];

  for (const [col, facing] of facings.entries()) {
    for (const [group, atlasRows] of Object.entries(rows)) {
      const poses = model[group][facing];

      if (poses.length !== atlasRows.length) {
        throw new Error(`${name} ${facing} ${group}: expected ${atlasRows.length} poses`);
      }

      for (const [index, row] of atlasRows.entries()) {
        const pose = poses[index];
        const art = crop(pose);
        const width = Math.round(art.width * pose.scale);
        const height = Math.round(art.height * pose.scale);
        // Wide weapons and asymmetric poses can use the authored body center instead of crop center.
        const center = pose.center ?? art.width / 2;
        const left = Math.round(layout.center - center * pose.scale);
        const top = layout.ground - height;

        if (
          !Number.isFinite(pose.scale) ||
          width <= 0 ||
          height <= 0 ||
          left < layout.safeGutter ||
          left + width > layout.cell - layout.safeGutter ||
          top < layout.safeGutter
        ) {
          throw new Error(`${name} ${facing} ${group} ${index}: pose exceeds the safe cell bounds`);
        }

        atlas.drawImage(art, col * layout.cell + left, row * layout.cell + top, width, height);
        const [sourceLeft, sourceTop, sourceWidth, sourceHeight] = pose.rect;
        const rect = { left: sourceLeft, top: sourceTop, width: sourceWidth, height: sourceHeight };
        frames.push({ ...pose, rect, row, col, left, top, width, height });
      }
    }
  }

  const portrait = document.createElement('canvas');
  portrait.width = portrait.height = layout.portrait;
  portrait.getContext('2d').drawImage(crop(model.portrait), 0, 0, layout.portrait, layout.portrait);

  return {
    output,
    frames,
    walkRows: rows.walk,
    name,
    portrait: portrait.toDataURL().split(',')[1],
  };
}
