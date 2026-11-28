import { useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { GoldBalance } from '@emberfall/ui';
import {
  MAX_ITEM_STARS,
  type BackpackItem,
  type ClientMessage,
  type Player,
} from '@emberfall/core/contracts';
import {
  eligibleItemStats,
  enchantingStationInRange,
  GEAR_DEFINITIONS,
  improvableItems,
  ITEM_ENCHANT_PRICE,
  itemRarity,
} from '@emberfall/core';
import { GearPicker } from './equipment/GearPicker';
import { enchantBadge } from './equipment/enchant-badge';
import { capitalize, SLOT_LABELS } from './equipment/metadata';
import { rolledBadges } from './equipment/rolled-badges';

function describeItem(item: BackpackItem) {
  return [
    capitalize(itemRarity(item)),
    `${item.stars ?? 0}/${MAX_ITEM_STARS} stars`,
    ...rolledBadges(item).map(({ label, value }) => {
      return `${label} ${value}`;
    }),
  ].join(' · ');
}

export function Enchanting({
  player,
  send,
  disabled,
}: {
  player: Player;
  send: (message: ClientMessage) => void;
  disabled: boolean;
}) {
  const [selection, setSelection] = useState<{ id: string; slot?: string } | null>(null);
  const entries = improvableItems(player).filter(({ item }) => {
    return eligibleItemStats(GEAR_DEFINITIONS[item.itemId].gearType, itemRarity(item)).length > 0;
  });
  const selected = entries.find((entry) => {
    return selection?.slot !== undefined
      ? entry.slot === selection.slot
      : entry.slot === undefined && entry.item.id === selection?.id;
  });
  const item = selected?.item;
  const badge = enchantBadge(item);
  const coins = player.coins ?? 0;
  const inRange = enchantingStationInRange(player);

  return (
    <Stack spacing={2}>
      <Typography>Add or reroll one random stat on a piece of equipment.</Typography>
      <GoldBalance name='Enchanting station' coins={coins} />
      <Stack direction='row' spacing={2} sx={{ alignItems: 'center' }}>
        <GearPicker
          entries={entries}
          item={item}
          action='enchant'
          describe={(entry) => {
            const enchant = enchantBadge(entry);

            return enchant
              ? `${describeItem(entry)} · ${enchant.label} ${enchant.value}`
              : describeItem(entry);
          }}
          onPick={(entry) => {
            setSelection({ id: entry.item.id, slot: entry.slot });
          }}
        />
        <Box>
          <Typography>{item ? GEAR_DEFINITIONS[item.itemId].name : 'Choose an item'}</Typography>
          {item && (
            <Typography variant='body2' color='text.secondary'>
              {selected?.slot ? SLOT_LABELS[selected.slot] : 'Backpack'} · {describeItem(item)}
            </Typography>
          )}
        </Box>
      </Stack>
      {item && (
        <Typography role='status'>
          {badge ? `${badge.label} ${badge.value}` : 'No enchant yet'}
        </Typography>
      )}
      {!inRange && (
        <Typography color='error'>Approach the Mage’s Tower or enchanting station.</Typography>
      )}
      {item && coins < ITEM_ENCHANT_PRICE && (
        <Typography color='error'>Not enough gold.</Typography>
      )}
      <Button
        variant='contained'
        disabled={disabled || !inRange || !item || coins < ITEM_ENCHANT_PRICE}
        onClick={() => {
          if (item) {
            send({
              type: 'enchantItem',
              id: item.id,
              slot: selected?.slot,
              revision: item.enchant?.revision ?? null,
            });
          }
        }}
      >
        {badge ? 'Re-enchant' : 'Enchant'} · {ITEM_ENCHANT_PRICE} gold
      </Button>
    </Stack>
  );
}
