export function outlineCursorImage(sprite: HTMLImageElement, color: string, width: number) {
  const canvas = document.createElement('canvas');
  canvas.width = sprite.naturalWidth + width * 2;
  canvas.height = sprite.naturalHeight + width * 2;
  const context = canvas.getContext('2d')!;

  for (let y = -width; y <= width; y += 1) {
    for (let x = -width; x <= width; x += 1) {
      if (x * x + y * y <= width * width) {
        context.drawImage(sprite, width + x, width + y);
      }
    }
  }

  context.globalCompositeOperation = 'source-in';
  context.fillStyle = color;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.globalCompositeOperation = 'source-over';
  context.drawImage(sprite, width, width);

  return canvas.toDataURL();
}
