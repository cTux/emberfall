// A 4 px limit keeps even the largest padded cursor at 72 px. Zero retains the shipped art.
export const CURSOR_OUTLINE = {
  min: 0,
  max: 4,
  step: 1,
  colors: [
    { name: 'Ivory', value: '#f5ead3' },
    { name: 'Charcoal', value: '#242129' },
    { name: 'Gold', value: '#ffcc68' },
    { name: 'Cyan', value: '#62e6ff' },
    { name: 'Pink', value: '#ff90c7' },
  ],
} as const;
