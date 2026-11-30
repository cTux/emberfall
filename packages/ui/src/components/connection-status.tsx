import { Box } from '@mui/material';
import { GameTooltip } from './GameTooltip';

export function ConnectionStatus({
  status,
  description,
}: {
  status: 'connected' | 'connecting' | 'disconnected' | 'mismatch';
  description?: string;
}) {
  return (
    <GameTooltip title={description} describeChild>
      <Box
        component='span'
        role='status'
        aria-label={status === 'connected' ? 'World server online' : `World server ${status}`}
        sx={{
          display: 'block',
          width: 10,
          height: 10,
          borderRadius: '50%',
          bgcolor:
            status === 'connected'
              ? 'success.main'
              : status === 'connecting' || status === 'mismatch'
                ? 'warning.main'
                : 'error.main',
        }}
      />
    </GameTooltip>
  );
}
