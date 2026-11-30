import { useState } from 'react';
import { Box, Button, Menu, MenuItem, Stack } from '@mui/material';
import { GearTooltipStyled, GoldBalance, ItemTooltip, ITEM_TOOLTIP_WIDTH } from '@emberfall/ui';
import type { improvableItems } from '@emberfall/core';
import type { Player } from '@emberfall/core/contracts';
import { backpackViews } from './backpack';
import { SLOT_LABELS } from './metadata';

// Match the action bar's square icon picker and bounded wrapping menu.
const PICKER = { tileSize: 52, maxWidth: 300 };

export function GearPicker({
  entries,
  selected,
  player,
  service,
  action,
  onPick,
}: {
  entries: ReturnType<typeof improvableItems>;
  selected?: ReturnType<typeof improvableItems>[number];
  player: Player;
  service: string;
  action: string;
  onPick: (entry: ReturnType<typeof improvableItems>[number]) => void;
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const item = selected && backpackViews([selected.item], player, false)[0];
  const triggerLabel = item ? 'Change item' : 'Choose item';
  const tile = {
    width: PICKER.tileSize,
    height: PICKER.tileSize,
    p: 0,
    '& img': { width: '100%', height: '100%' },
  };

  return (
    <>
      <Stack direction='row' sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <GoldBalance name={service} coins={player.coins ?? 0} />
        <Button
          variant='outlined'
          aria-label={`${triggerLabel} to ${action}`}
          aria-haspopup='menu'
          aria-expanded={!!anchor}
          onClick={(event) => {
            setAnchor(event.currentTarget);
          }}
        >
          {triggerLabel}
        </Button>
      </Stack>
      {selected && item && (
        <Box
          component='section'
          aria-label='Selected item'
          sx={{
            alignSelf: 'center',
            width: ITEM_TOOLTIP_WIDTH,
            maxWidth: '100%',
            boxSizing: 'border-box',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'common.black',
            p: 1.25,
          }}
        >
          <ItemTooltip
            key={item.id}
            item={item}
            stats={item.stats}
            location={selected.slot ? SLOT_LABELS[selected.slot] : 'Backpack'}
            showFooter={false}
          />
        </Box>
      )}
      <Menu
        anchorEl={anchor}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        open={!!anchor}
        onClose={() => {
          setAnchor(null);
        }}
        slotProps={{
          list: {
            'aria-label': `Equipment to ${action}`,
            sx: { display: 'flex', flexWrap: 'wrap', gap: 1, p: 1, maxWidth: PICKER.maxWidth },
          },
        }}
      >
        {anchor &&
          entries.map((entry) => {
            const place = entry.slot ? SLOT_LABELS[entry.slot] : 'Backpack';
            const candidate = backpackViews([entry.item], player, false)[0];
            const name = `${candidate.name} · ${place} · ${candidate.subtitle}`;

            return (
              <GearTooltipStyled
                key={`${entry.slot ?? 'backpack'}:${entry.item.id}`}
                describeChild
                interactive={false}
                placement='left-start'
                title={
                  <ItemTooltip
                    item={candidate}
                    stats={candidate.stats}
                    location={place}
                    showFooter={false}
                  />
                }
              >
                <MenuItem
                  aria-label={name}
                  sx={{
                    ...tile,
                    minHeight: 0,
                    border: '1px solid',
                    borderColor: candidate.rarityColor ?? 'divider',
                  }}
                  onClick={() => {
                    onPick(entry);
                    setAnchor(null);
                  }}
                >
                  {candidate.icon}
                </MenuItem>
              </GearTooltipStyled>
            );
          })}
        {!entries.length && <MenuItem disabled>No equipment available</MenuItem>}
      </Menu>
    </>
  );
}
