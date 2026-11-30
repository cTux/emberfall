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
  ITEM_REROLL_PRICE,
  itemRarity,
  scrollDeskInRange,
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

const services = {
  enchant: {
    name: 'Enchanting station',
    description: 'Add or reroll one random stat on a piece of equipment.',
    approach: 'Approach the Mage’s Tower or enchanting station.',
    price: ITEM_ENCHANT_PRICE,
    inRange: enchantingStationInRange,
  },
  reroll: {
    name: 'Scroll desk',
    description: 'Reroll an item’s base stats. Its enchantment and stars stay intact.',
    approach: 'Approach the scroll desk beside the Mage’s Tower.',
    price: ITEM_REROLL_PRICE,
    inRange: scrollDeskInRange,
  },
} as const;

export function MageEquipmentService({
  player,
  send,
  disabled,
  mode,
}: {
  player: Player;
  send: (message: ClientMessage) => void;
  disabled: boolean;
  mode: keyof typeof services;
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
  const service = services[mode];
  const inRange = service.inRange(player);
  const action = mode === 'reroll' ? 'Reroll base stats' : badge ? 'Re-enchant' : 'Enchant';

  return (
    <Stack spacing={2}>
      <Typography>{service.description}</Typography>
      <GoldBalance name={service.name} coins={coins} />
      <Stack direction='row' spacing={2} sx={{ alignItems: 'center' }}>
        <GearPicker
          entries={entries}
          item={item}
          action={mode}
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
            <Typography variant='body2' color='text.secondary' aria-live='polite'>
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
      {!inRange && <Typography color='error'>{service.approach}</Typography>}
      {item && coins < service.price && <Typography color='error'>Not enough gold.</Typography>}
      <Button
        variant='contained'
        disabled={disabled || !inRange || !item || coins < service.price}
        onClick={() => {
          if (item) {
            const target = { id: item.id, slot: selected?.slot };
            send(
              mode === 'reroll'
                ? { type: 'rerollItem', ...target }
                : { type: 'enchantItem', ...target, revision: item.enchant?.revision ?? null },
            );
          }
        }}
      >
        {action} · {service.price} gold
      </Button>
    </Stack>
  );
}
