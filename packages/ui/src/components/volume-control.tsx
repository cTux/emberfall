import type { VolumeControlProps } from './volume-control-props.tsx';
import { Stack, Typography, Slider } from '@mui/material';

// Display normalized values as percentages and use five-point steps for keyboard adjustment.
const VOLUME_DISPLAY = { fullPercent: 100, step: 0.05 };

export function VolumeControl({ label, value, disabled, showValue, onChange }: VolumeControlProps) {
  const formatPercent = (fraction: number) => {
    return `${Math.round(fraction * VOLUME_DISPLAY.fullPercent)}%`;
  };

  return (
    <Stack spacing={1}>
      <Stack direction='row' sx={{ justifyContent: 'space-between' }}>
        <Typography>{label}</Typography>
        {showValue && <Typography aria-hidden='true'>{formatPercent(value)}</Typography>}
      </Stack>
      <Slider
        aria-label={label}
        value={value}
        min={0}
        max={1}
        step={VOLUME_DISPLAY.step}
        disabled={disabled}
        valueLabelDisplay={showValue ? 'off' : 'auto'}
        valueLabelFormat={formatPercent}
        getAriaValueText={formatPercent}
        onChange={(_, next) => {
          return onChange(next);
        }}
      />
    </Stack>
  );
}
