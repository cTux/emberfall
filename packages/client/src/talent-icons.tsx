import { PERCENT } from '@emberfall/core/contracts';
import { Box } from '@mui/material';
import { clientAsset } from './urls';

// Five by eight 128px cells match the branch-major order, ten talents per branch.
const SHEET = { columns: 5, rows: 8 } as const;

export function TalentIcon({ index, classId }: { index: number; classId: string }) {
  const column = index % SHEET.columns;
  const row = Math.floor(index / SHEET.columns);

  return (
    <Box
      component='span'
      aria-hidden='true'
      sx={{
        display: 'block',
        width: '100%',
        height: '100%',
        backgroundImage: `url("${clientAsset(`/assets/talents/redesign/${classId}-icons.png`)}")`,
        backgroundSize: `${SHEET.columns * PERCENT}% ${SHEET.rows * PERCENT}%`,
        backgroundPosition: `${(column / (SHEET.columns - 1)) * PERCENT}% ${(row / (SHEET.rows - 1)) * PERCENT}%`,
        backgroundRepeat: 'no-repeat',
      }}
    />
  );
}
