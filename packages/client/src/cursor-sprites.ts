// Measurements are independent for 32, 48 and 64 px; the drag hands share the glove's anchor.
export const CURSOR_SPRITES = [
  { name: 'default', fallback: 'default', hotspots: { 32: [5, 3], 48: [7, 3], 64: [10, 3] } },
  { name: 'pointer', fallback: 'pointer', hotspots: { 32: [5, 3], 48: [7, 3], 64: [9, 3] } },
  { name: 'attack', fallback: 'crosshair', hotspots: { 32: [3, 3], 48: [4, 3], 64: [5, 3] } },
  { name: 'aim', fallback: 'crosshair', hotspots: { 32: [16, 16], 48: [24, 24], 64: [32, 32] } },
  { name: 'pressed', fallback: 'crosshair', hotspots: { 32: [4, 4], 48: [5, 5], 64: [6, 5] } },
  {
    name: 'disabled',
    fallback: 'not-allowed',
    hotspots: { 32: [16, 16], 48: [24, 24], 64: [32, 32] },
  },
  { name: 'grab', fallback: 'grab', hotspots: { 32: [5, 3], 48: [7, 3], 64: [10, 3] } },
  { name: 'grabbing', fallback: 'grabbing', hotspots: { 32: [5, 3], 48: [7, 3], 64: [10, 3] } },
  { name: 'text', fallback: 'text', hotspots: { 32: [16, 16], 48: [24, 24], 64: [32, 32] } },
] as const;
