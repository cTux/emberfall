import { GameTooltip } from './GameTooltip';
import { Box, ButtonBase, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';

// Locked nodes retain half-opacity so their tree position remains discoverable.
const LOCKED_NODE_OPACITY = 0.5;

// The presented talent contract has two ranks per node; the host owns learning rules.
const MAX_DISPLAYED_TALENT_RANK = 2;
export interface TalentNodeView {
  id: string;
  name: string;
  description: ReactNode;
  icon?: ReactNode;
  kind?: 'ability' | 'extension';
  learned: boolean;
  available: boolean;
  rank: number;
  level: number;
  column: number;
  row: number;
}
export interface TalentTreeProps {
  nodes: readonly TalentNodeView[];
  points: number;
  columns?: readonly string[];
  onLearn: (id: string) => void;
}
export function TalentTree({ nodes, points, columns = [], onLearn }: TalentTreeProps) {
  const columnCount = nodes.reduce(
    (count, node) => {
      return Math.max(count, node.column + 1);
    },
    Math.max(1, columns.length),
  );

  return (
    <Stack spacing={2}>
      <Typography role='status'>
        {points} talent {points === 1 ? 'point' : 'points'} available
      </Typography>
      <Box
        data-talent-map
        sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
          gap: 1,
          overflowWrap: 'anywhere',
        }}
      >
        {columns.map((name) => {
          return (
            <Typography key={name} sx={{ textAlign: 'center', fontWeight: 700 }}>
              {name}
            </Typography>
          );
        })}
        {[...nodes]
          .sort((a, b) => {
            return a.row - b.row || a.column - b.column;
          })
          .map((node) => {
            return (
              <GameTooltip
                key={node.id}
                describeChild
                placement='top'
                enterTouchDelay={0}
                title={
                  <Stack spacing={1}>
                    <Typography sx={{ fontWeight: 700 }}>
                      {node.name} · {node.rank}/2
                    </Typography>
                    <Typography variant='body2'>{node.description}</Typography>
                    {node.kind === 'ability' && (
                      <Typography variant='body2'>
                        Active ability · assign to the action bar.
                      </Typography>
                    )}
                    <Typography variant='body2'>
                      Requires level {node.level}. No prerequisite talents.
                    </Typography>
                    <Typography variant='body2'>
                      {node.available
                        ? 'Learn the next rank for 1 point.'
                        : node.rank >= MAX_DISPLAYED_TALENT_RANK
                          ? 'Fully learned.'
                          : 'Requires the indicated level and an available point.'}
                    </Typography>
                  </Stack>
                }
              >
                <ButtonBase
                  data-talent-node={node.id}
                  aria-label={`${node.name}: rank ${node.rank} of 2, ${node.available ? 'Available' : 'Locked'}`}
                  aria-disabled={!node.available}
                  onClick={() => {
                    if (node.available) {
                      onLearn(node.id);
                    }
                  }}
                  sx={{
                    p: 1,
                    gap: 1,
                    minWidth: 0,
                    flexDirection: { xs: 'column', sm: 'row' },
                    justifyContent: 'flex-start',
                    textAlign: 'left',
                    border: 1,
                    borderColor: node.learned ? 'primary.main' : 'transparent',
                    bgcolor: 'background.paper',
                    opacity: node.learned || node.available ? 1 : LOCKED_NODE_OPACITY,
                    '&:focus-visible': { outline: '2px solid', outlineColor: 'info.main' },
                  }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      flexShrink: 0,
                      outline: node.kind === 'ability' ? '2px solid' : undefined,
                      outlineColor: 'info.main',
                      outlineOffset: 1,
                    }}
                  >
                    {node.icon}
                  </Box>
                  <Stack sx={{ minWidth: 0 }}>
                    <Typography variant='body2'>{node.name}</Typography>
                    <Typography variant='caption' color='text.secondary'>
                      Lv {node.level} · {node.rank}/2
                    </Typography>
                  </Stack>
                </ButtonBase>
              </GameTooltip>
            );
          })}
      </Box>
    </Stack>
  );
}
