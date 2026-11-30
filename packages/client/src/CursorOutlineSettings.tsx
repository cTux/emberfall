import { Box, ButtonBase, Slider, Stack, Typography } from '@mui/material';
import { useId } from 'react';
import { clientAsset } from './client-asset';
import { CURSOR_OUTLINE } from './cursor-outline';
import { GameTooltip } from '@emberfall/ui';
import type { Preferences } from './preferences';

const PREVIEWS = [
  { name: 'Glove', sprite: 'default' },
  { name: 'Sword', sprite: 'attack' },
  { name: 'Reticle', sprite: 'aim' },
];

export function CursorOutlineSettings({
  preferences,
  onChange,
}: {
  preferences: Preferences;
  onChange: (
    outline: Partial<Pick<Preferences, 'cursorOutlineColor' | 'cursorOutlineWidth'>>,
  ) => void;
}) {
  const {
    cursorOutlineColor: color,
    cursorOutlineWidth: width,
    cursorSize,
    customCursor,
  } = preferences;
  const widthLabel = useId();
  const colorLabel = useId();
  const previewSize = cursorSize + CURSOR_OUTLINE.max * 2;

  return (
    <Stack spacing={1} sx={{ mb: 1 }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
        <Box role='group' aria-labelledby={colorLabel}>
          <Typography id={colorLabel}>Outline color</Typography>
          <Stack direction='row' useFlexGap sx={{ gap: 0.5, flexWrap: 'wrap' }}>
            {CURSOR_OUTLINE.colors.map(({ name, value }) => {
              return (
                <GameTooltip key={value} title={name} describeChild>
                  <ButtonBase
                    aria-label={name}
                    aria-pressed={color === value}
                    disabled={!customCursor}
                    onClick={() => {
                      return onChange({ cursorOutlineColor: value });
                    }}
                    sx={{
                      width: '1.5rem',
                      height: '1.5rem',
                      bgcolor: value,
                      border: 1,
                      borderColor: 'divider',
                      borderRadius: 0.5,
                      '&[aria-pressed=true]': {
                        outline: '2px solid',
                        outlineColor: 'primary.main',
                      },
                      '&.Mui-focusVisible': {
                        outline: '2px dashed',
                        outlineColor: 'text.primary',
                        outlineOffset: 1,
                        zIndex: 1,
                      },
                      '&.Mui-disabled': { opacity: 0.5 },
                    }}
                  />
                </GameTooltip>
              );
            })}
            <GameTooltip title='Custom outline color' describeChild>
              <Box
                component='input'
                type='color'
                aria-label='Custom outline color'
                value={color}
                disabled={!customCursor}
                onChange={(event) => {
                  return onChange({ cursorOutlineColor: event.currentTarget.value });
                }}
                sx={{
                  width: '1.75rem',
                  height: '1.5rem',
                  p: 0,
                  bgcolor: 'background.paper',
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 0.5,
                }}
              />
            </GameTooltip>
          </Stack>
        </Box>
        <Box sx={{ px: 0.5 }}>
          <Typography>
            <span id={widthLabel}>Outline width</span> · {width ? `${width} px` : 'Off'}
          </Typography>
          <Slider
            size='small'
            aria-labelledby={widthLabel}
            getAriaValueText={(value) => {
              return value ? `${value} pixels` : 'Off';
            }}
            value={width}
            min={CURSOR_OUTLINE.min}
            max={CURSOR_OUTLINE.max}
            step={CURSOR_OUTLINE.step}
            disabled={!customCursor}
            onChange={(_, value) => {
              return onChange({ cursorOutlineWidth: value });
            }}
          />
        </Box>
      </Box>
      {customCursor && (
        <Stack
          role='group'
          aria-label='Cursor previews'
          direction='row'
          sx={{
            justifyContent: 'space-around',
            p: 0.5,
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            backgroundImage: `url("${clientAsset('assets/wardrobe-style/terrain.png')}")`,
            // The left third of the atlas contains forest grass.
            backgroundSize: '300% auto',
            backgroundPosition: 'left center',
          }}
        >
          {PREVIEWS.map(({ name, sprite }) => {
            return (
              <Stack key={sprite} sx={{ alignItems: 'center' }}>
                <Box
                  aria-hidden='true'
                  sx={{
                    height: previewSize,
                    width: previewSize,
                    backgroundImage: `var(--cursor-image-${sprite})`,
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                  }}
                />
                <Typography
                  variant='caption'
                  sx={{ px: 0.5, bgcolor: 'background.paper', borderRadius: 0.5 }}
                >
                  {name}
                </Typography>
              </Stack>
            );
          })}
        </Stack>
      )}
    </Stack>
  );
}
