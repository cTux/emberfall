import { useState } from 'react';
import { Button, Menu, MenuItem, Tooltip } from '@mui/material';
import { GEAR_DEFINITIONS, type improvableItems } from '@emberfall/core';
import type { BackpackItem } from '@emberfall/core/contracts';
import { itemIcon } from './item-icon';
import { SLOT_LABELS } from './metadata';

// Match the action bar's square icon picker and bounded wrapping menu.
const PICKER = { tileSize: 52, maxWidth: 300 };

export function GearPicker({
  entries,
  item,
  action,
  describe,
  onPick,
}: {
  entries: ReturnType<typeof improvableItems>;
  item?: BackpackItem;
  action: string;
  describe?: (item: BackpackItem) => string;
  onPick: (entry: ReturnType<typeof improvableItems>[number]) => void;
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const tile = {
    width: PICKER.tileSize,
    height: PICKER.tileSize,
    p: 0,
    '& img': { width: '100%', height: '100%' },
  };

  return (
    <>
      <Button
        aria-label={`Choose item to ${action}`}
        aria-haspopup='menu'
        aria-expanded={!!anchor}
        onClick={(event) => {
          setAnchor(event.currentTarget);
        }}
        sx={{ ...tile, minWidth: 0 }}
      >
        {item ? itemIcon(item.itemId) : '+'}
      </Button>
      <Menu
        anchorEl={anchor}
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
        {entries.map((entry) => {
          const place = entry.slot ? SLOT_LABELS[entry.slot] : 'Backpack';
          const name = `${GEAR_DEFINITIONS[entry.item.itemId].name} · ${place}${describe ? ` · ${describe(entry.item)}` : ''}`;

          return (
            <Tooltip key={`${entry.slot ?? 'backpack'}:${entry.item.id}`} title={name}>
              <MenuItem
                aria-label={name}
                sx={{ ...tile, minHeight: 0 }}
                onClick={() => {
                  onPick(entry);
                  setAnchor(null);
                }}
              >
                {itemIcon(entry.item.itemId)}
              </MenuItem>
            </Tooltip>
          );
        })}
        {!entries.length && <MenuItem disabled>No equipment available</MenuItem>}
      </Menu>
    </>
  );
}
