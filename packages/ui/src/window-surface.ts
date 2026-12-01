import type { Theme } from '@mui/material/styles';

// Match the game's 80% opacity default in previews without a host preference.
const DEFAULT_WINDOW_OPACITY = 0.8;

export const windowSurface = (theme: Theme) => {
  return {
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 0,
    backgroundColor: `rgba(0, 0, 0, var(--game-window-opacity, ${DEFAULT_WINDOW_OPACITY}))`,
    backgroundImage: 'none',
    backgroundClip: 'padding-box',
    color: theme.palette.text.primary,
  };
};
