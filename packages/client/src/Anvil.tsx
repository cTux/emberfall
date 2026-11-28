import { useState } from 'react';
import { Box, Button, Rating, Stack, Typography } from '@mui/material';
import { GoldBalance } from '@emberfall/ui';
import {
  MAX_ITEM_STARS,
  PERCENT,
  type ClientMessage,
  type Player,
} from '@emberfall/core/contracts';
import {
  anvilInRange,
  game,
  GEAR_DEFINITIONS,
  improvableItems,
  ITEM_IMPROVEMENT_PRICES,
  ITEM_STAR_BONUS,
  improvedItemStats,
} from '@emberfall/core';
import { GearPicker } from './equipment/GearPicker';
import { number, SLOT_LABELS } from './equipment/metadata';
import { rolledBadges } from './equipment/badges';

export function Anvil({
  player,
  send,
  disabled,
}: {
  player: Player;
  send: (message: ClientMessage) => void;
  disabled: boolean;
}) {
  const [selection, setSelection] = useState<{ id: string; slot?: string } | null>(null);
  const entries = improvableItems(player);
  const selected = entries.find((entry) => {
    return selection?.slot !== undefined
      ? entry.slot === selection.slot
      : entry.item.id === selection?.id && entry.slot === undefined;
  });
  const item = selected?.item;
  const gear = item ? GEAR_DEFINITIONS[item.itemId] : undefined;
  const stars = item?.stars ?? 0;
  const price = ITEM_IMPROVEMENT_PRICES[stars];
  const inRange = anvilInRange(player);
  const next = { stars: Math.min(MAX_ITEM_STARS, stars + 1) };
  const currentStats = improvedItemStats(gear?.stats ?? {}, item);
  const nextStats = improvedItemStats(gear?.stats ?? {}, next);
  const currentRolls = rolledBadges(item);
  const nextRolls = rolledBadges(item ? { ...item, ...next } : undefined);

  return (
    <Stack spacing={2}>
      <Typography>
        Choose equipment to improve. Each star adds 10% of its original stats, up to five stars.
      </Typography>
      <GoldBalance name='Anvil' coins={player.coins ?? 0} />
      <Stack direction='row' spacing={2} sx={{ alignItems: 'center' }}>
        <GearPicker
          entries={entries}
          item={item}
          action='improve'
          describe={(entry) => {
            return `${entry.stars ?? 0}/${MAX_ITEM_STARS} stars`;
          }}
          onPick={(entry) => {
            setSelection({ id: entry.item.id, slot: entry.slot });
          }}
        />
        <Box>
          <Typography>{gear?.name ?? 'Choose an item'}</Typography>
          {item && (
            <Typography variant='body2' color='text.secondary'>
              {selected?.slot ? SLOT_LABELS[selected.slot] : 'Backpack'}
            </Typography>
          )}
          <Rating
            readOnly
            value={stars}
            max={MAX_ITEM_STARS}
            aria-label={`${stars} of ${MAX_ITEM_STARS} stars`}
          />
        </Box>
      </Stack>
      {item && (
        <>
          <Typography role='status'>
            {stars === MAX_ITEM_STARS
              ? 'Maximum improvement reached'
              : `${stars} → ${stars + 1} stars · +${number(next.stars * ITEM_STAR_BONUS * PERCENT)}% original stats`}
          </Typography>
          <Stack spacing={0.5} aria-label='Improvement stats'>
            {Object.entries(currentStats).map(([stat, value]) => {
              const definition = game.registries.stats.require(stat);
              const multiplier = definition.format === 'percent' ? PERCENT : 1;
              const unit = definition.format === 'percent' ? '%' : '';

              return (
                <Typography key={stat} variant='body2'>
                  {definition.label}: {number(value * multiplier)}
                  {unit} → {number(nextStats[stat] * multiplier)}
                  {unit}
                </Typography>
              );
            })}
            {currentRolls.map((badge, index) => {
              return (
                <Typography key={badge.label} variant='body2'>
                  {badge.label}: {badge.value} → {nextRolls[index].value}
                </Typography>
              );
            })}
          </Stack>
        </>
      )}
      {!inRange && <Typography color='error'>Use the smithing anvil in the village.</Typography>}
      {item && price !== undefined && (player.coins ?? 0) < price && (
        <Typography color='error'>Not enough gold.</Typography>
      )}
      <Button
        variant='contained'
        disabled={
          disabled || !inRange || !item || price === undefined || (player.coins ?? 0) < price
        }
        onClick={() => {
          if (item) {
            send({ type: 'improveItem', id: item.id, slot: selected?.slot, stars });
          }
        }}
      >
        {price === undefined ? 'Fully improved' : `Improve · ${price} gold`}
      </Button>
    </Stack>
  );
}
