import { useState, useRef, type ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { GearTooltipStyled } from './equipment.styles';
import { ItemStatStyled, ItemTooltipContentStyled } from './item-tooltip.styles';

export interface EquipmentBadgeView {
  label: string;
  icon:
    | 'power'
    | 'range'
    | 'cooldown'
    | 'physical'
    | 'criticalChance'
    | 'criticalDamage'
    | 'bleed'
    | 'poison'
    | 'burn'
    | 'roots'
    | 'projectiles'
    | 'speed'
    | 'duration'
    | 'splash'
    | 'nature'
    | 'magic';
  value?: string;
  explanation: string;
  enchanted?: boolean;
}

export interface ItemTooltipView {
  rarity?: string;
  rarityColor?: string;
  name: string;
  icon: ReactNode;
  subtitle?: string;
  primary?: { label: string; value: string };
  details?: string;
  equipRestriction?: string;
  price?: number;
  comparison?: {
    rows: {
      label: string;
      value: string;
      enchanted?: boolean;
      delta?: { value: string; improved: boolean };
    }[];
  };
}

/** Shared item layout; the host owns item rules and contextual actions. */
export function ItemTooltip({
  item,
  quantity,
  action,
  stats = [],
  onBack,
  location,
  showFooter = true,
}: {
  item: ItemTooltipView;
  quantity?: number;
  action?: string;
  stats?: EquipmentBadgeView[];
  onBack?: () => void;
  location?: string;
  showFooter?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [openStat, setOpenStat] = useState<number | null>(null);

  return (
    <ItemTooltipContentStyled ref={root}>
      <Stack direction='row' spacing={1} sx={{ alignItems: 'center' }} className='item-header'>
        <Box aria-hidden='true' className='item-icon'>
          {item.icon}
        </Box>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction='row' spacing={1} sx={{ justifyContent: 'space-between' }}>
            <Typography variant='subtitle2' sx={{ fontWeight: 700, color: item.rarityColor }}>
              {item.name}
            </Typography>
            {location && (
              <Typography variant='body2' color='text.secondary' sx={{ whiteSpace: 'nowrap' }}>
                {location}
              </Typography>
            )}
          </Stack>
          {(item.subtitle || item.rarity) && (
            <Typography variant='body2' color='text.secondary'>
              {item.rarity && (
                <Box component='span' sx={{ color: item.rarityColor }}>
                  {item.rarity}{' '}
                </Box>
              )}
              {item.subtitle}
            </Typography>
          )}
        </Box>
      </Stack>
      {item.equipRestriction && (
        <Typography variant='body2' sx={{ color: 'error.main' }}>
          {item.equipRestriction}
        </Typography>
      )}
      {item.primary && !item.comparison && (
        <Stack direction='row' sx={{ alignItems: 'baseline' }} spacing={0.5}>
          <Typography component='span' className='item-power'>
            {item.primary.value}
          </Typography>
          <Typography component='span' variant='subtitle2'>
            {item.primary.label}
          </Typography>
        </Stack>
      )}
      {item.details && <Typography variant='body2'>{item.details}</Typography>}
      {stats
        .filter((stat) => {
          return !item.comparison || !stat.value;
        })
        .map((stat, index) => {
          return (
            <GearTooltipStyled
              key={`${stat.label}-${index}`}
              open={openStat === index}
              onOpen={() => {
                return setOpenStat(index);
              }}
              onClose={() => {
                return setOpenStat(null);
              }}
              describeChild
              placement='bottom'
              slotProps={{
                popper: {
                  container: () => {
                    return root.current?.closest('.MuiDialog-container') ?? document.body;
                  },
                },
              }}
              title={<Typography variant='body2'>{stat.explanation}</Typography>}
            >
              <ItemStatStyled
                aria-label={`${stat.label}${stat.value ? `: ${stat.value}` : ''}${stat.enchanted ? ' (enchanted)' : ''}`}
                data-equipment-badge={stat.icon}
                data-enchanted={stat.enchanted ? true : undefined}
                onClick={() => {
                  return setOpenStat(index);
                }}
                onKeyDown={(event) => {
                  if (index === 0 && event.key === 'Tab' && event.shiftKey && onBack) {
                    event.preventDefault();
                    onBack();
                  }
                }}
              >
                {stat.value ? (
                  <>
                    <Box
                      component='span'
                      sx={{ color: stat.enchanted ? 'inherit' : 'text.secondary' }}
                    >
                      {stat.label}
                    </Box>
                    <span>{stat.value}</span>
                  </>
                ) : (
                  <Box className='item-effect' sx={{ width: '100%', py: 0.5 }}>
                    <Typography variant='body2' color='primary.main' sx={{ fontWeight: 700 }}>
                      {stat.label}
                    </Typography>
                    <Typography variant='body2'>{stat.explanation}</Typography>
                  </Box>
                )}
              </ItemStatStyled>
            </GearTooltipStyled>
          );
        })}
      {item.comparison && (
        <Box>
          {item.comparison.rows.map((row, index) => {
            return (
              <Stack
                key={`${row.label}-${index}`}
                direction='row'
                spacing={1}
                data-enchanted={row.enchanted ? true : undefined}
                sx={{
                  justifyContent: 'space-between',
                  color: row.enchanted ? 'enchant.main' : undefined,
                }}
              >
                <Typography variant='body2' color={row.enchanted ? 'inherit' : 'text.secondary'}>
                  {row.label}
                  {row.enchanted && (
                    <Box component='span' sx={{ position: 'absolute', clipPath: 'inset(50%)' }}>
                      {' (enchanted)'}
                    </Box>
                  )}
                </Typography>
                <Typography variant='body2' sx={{ whiteSpace: 'nowrap' }}>
                  {row.value}
                  {row.delta && (
                    <Box
                      component='span'
                      sx={{ color: row.delta.improved ? 'success.main' : 'error.main' }}
                    >
                      {' '}
                      ({row.delta.value})
                    </Box>
                  )}
                </Typography>
              </Stack>
            );
          })}
          {!item.comparison.rows.some((row) => {
            return row.delta;
          }) && (
            <Typography variant='body2' color='text.secondary'>
              Same stats
            </Typography>
          )}
        </Box>
      )}
      {quantity !== undefined && (
        <Stack direction='row' sx={{ justifyContent: 'space-between' }}>
          <Typography variant='body2' color='text.secondary'>
            Quantity
          </Typography>
          <Typography variant='body2'>{quantity}</Typography>
        </Stack>
      )}
      {showFooter && (
        <Stack
          direction='row'
          sx={{ justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap' }}
          className='item-footer'
        >
          <Typography variant='body2' color='primary.main'>
            {item.price ?? 1} gold{quantity !== undefined ? ' each' : ''}
          </Typography>
          {action && (
            <Typography variant='caption' color='text.secondary'>
              Right-click: {action.toLowerCase()}
            </Typography>
          )}
        </Stack>
      )}
    </ItemTooltipContentStyled>
  );
}
