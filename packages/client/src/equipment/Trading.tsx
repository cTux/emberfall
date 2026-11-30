import { memo, useState } from 'react';
import { Box, IconButton } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSackDollar } from '@fortawesome/free-solid-svg-icons/faSackDollar';
import { Backpack, ChapterTabs, GameTooltip } from '@emberfall/ui';
import type { ClientMessage, Player, TRADER_IDS } from '@emberfall/core/contracts';
import { backpackViews } from './backpack';
import { sameInventoryPlayer } from './same-inventory-player';

// Shift trades ten items, leaving Ctrl for the whole stack and an unmodified click for one item.
const SHIFT_TRADE_AMOUNT = 10;
const traderLabels = {
  innkeeper: "Innkeeper's backpack",
  craftsman: "Craftsman's backpack",
  mage: "Mage's backpack",
};

function TradingView({
  player,
  merchant,
  npcId,
  send,
}: {
  player: Player;
  merchant: import('@emberfall/core/contracts').Merchant;
  npcId: (typeof TRADER_IDS)[number];
  send: (message: ClientMessage) => void;
}) {
  const [tab, setTab] = useState('buy');
  const trade = (
    id: string,
    buying: boolean,
    modifiers: { shiftKey: boolean; ctrlKey: boolean },
  ) => {
    return send({
      type: 'trade',
      npcId,
      id,
      buying,
      amount: modifiers.ctrlKey ? 'stack' : modifiers.shiftKey ? SHIFT_TRADE_AMOUNT : 1,
    });
  };

  return (
    <ChapterTabs
      label='Trader inventory'
      value={tab}
      onChange={setTab}
      showHeading={false}
      chapters={[
        {
          id: 'buy',
          title: 'Buy',
          items: merchant.backpack,
          action: 'Buy',
          label: traderLabels[npcId],
        },
        {
          id: 'buyback',
          title: 'Buyback',
          items: merchant.buyback,
          action: 'Buy back',
          label: 'Buyback',
        },
      ].map(({ id, title, items, action, label }) => {
        return {
          id,
          title,
          content: tab === id && (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
                gap: 1.5,
              }}
            >
              <Backpack
                label={label}
                items={backpackViews(items, player)}
                coins={merchant.coins}
                action={action}
                inventory={`vendor-${id}`}
                drop={{
                  accepts: ['backpack'],
                  onDrop: (_, id, modifiers) => {
                    return trade(id, false, modifiers);
                  },
                }}
                onUse={(id, modifiers) => {
                  return trade(id, true, modifiers);
                }}
              />
              <Backpack
                label='Your backpack'
                items={backpackViews(player.backpack ?? [], player)}
                coins={player.coins ?? 0}
                action='Sell'
                inventory='backpack'
                drop={{
                  accepts: ['vendor-buy', 'vendor-buyback'],
                  onDrop: (_, id, modifiers) => {
                    return trade(id, true, modifiers);
                  },
                }}
                headerActions={
                  <GameTooltip title='Sell all'>
                    <span>
                      <IconButton
                        aria-label='Sell all'
                        disabled={!player.backpack?.length}
                        onClick={() => {
                          return send({
                            type: 'sellAll',
                            npcId,
                          });
                        }}
                        sx={{ color: 'primary.main', fontSize: '0.75rem', p: 0.5 }}
                      >
                        <FontAwesomeIcon icon={faSackDollar} aria-hidden='true' />
                      </IconButton>
                    </span>
                  </GameTooltip>
                }
                onUse={(id, modifiers) => {
                  return trade(id, false, modifiers);
                }}
              />
            </Box>
          ),
        };
      })}
    />
  );
}

export const Trading = memo(TradingView, (previous, next) => {
  return (
    previous.send === next.send &&
    previous.npcId === next.npcId &&
    sameInventoryPlayer(previous.player, next.player) &&
    JSON.stringify(previous.merchant) === JSON.stringify(next.merchant)
  );
});
