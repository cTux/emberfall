# Inventory, loot and trading

[Back to Game runtime](../new-runtime.md).

## Inventory, loot and shared trading

Scroll definitions declare a temporary stat bonus and duration. Per-class
progress stores expiration timestamps keyed by scroll item ID. Consumption
replaces that ID's deadline in the same save that removes the scroll.
Authoritative stat calculation ignores elapsed deadlines, and the renderer uses
those deadlines to show active status icons. Each scroll's inventory and status
icon use its item ID as the artwork filename. Wall-clock time continues while
offline. Old saves read without scroll buffs.

Enchanting uses the existing item picker and detached character transaction.
The server checks wrapped interaction range from the tower doorway or outdoor station, item ownership,
enchant version and gold before drawing a stat from the item's eligible pool.
An optional enchant record preserves the selected stat and revision independently
of intrinsic stats, normal rolls and stars. The shared item validator checks the
stat against the item definition and rarity. Iona has independent world stock,
gold and buyback in the existing merchant record.

The Scroll desk uses the same equipment picker and character transaction.
The server checks living village proximity to the desk, owned gear identity
and gold. Shared gear-roll rules replace the instance’s `stats` at its existing
rarity, then the server saves the result and the charge together before
publishing. The existing enchant record, stars and save schema are preserved.

Anvil improvements use optional integer `stars` (0–5) on the existing item
instance contract; absent fields retain zero-star behavior. Core's
`createImprovementRules` resolves only the authenticated player's equipped and
backpack gear. Starter equipment without an instance receives a fresh identity
on its first improvement. The command includes item identity, optional equipped
slot and expected current stars, preventing stale or duplicate requests from
charging again. The server checks living village proximity to the anvil and uses
the existing detached-copy, save-before-publication character transaction.
Shared stat calculation applies the additive star multiplier to intrinsic and
rolled contributions without rewriting their original values. Client previews,
tooltips and comparisons use that same multiplier. Prices remain unchanged.

`core/content/rules.ts` owns validated 20-slot backpack entries, stack merging,
gear exchange, consumable use, quantity-aware trades and atomic whole-backpack sales.
Merchant buyback is a separate newest-first queue capped at 20 entries, including
whole consumable stacks from Sell all and modifier sales. Trade commands accept
an optional `amount` of `1`, `10` or `'stack'`, defaulting to one for older callers.
Core resolves the amount against the current source stack and validates the total
price and destination before mutating either owner. The client maps Ctrl to
`'stack'`, Shift to `10`, and unmodified actions to `1` for RMB, Enter/Space and
vendor drops. Storehouse and item-use actions keep their existing behavior.

Concept diagram of the implemented controls (not a gameplay capture):

![Trade quantity controls](../../images/trade-quantity.svg)
Legacy merchant gear stock migrates to buyback; potion stock stays in Buy.
Stable entry IDs make stale
commands harmless. Gear definitions remain the source of intrinsic stats and base prices; core's bound `itemPrice` combines the base price, rarity multiplier and normalized rolled stat score for both UI and transactions.
Per-class progress includes the backpack; older saves default to an empty array.
Forest kill drops join the existing wrapped pickup system; training exits before
rewards. The saved client `autoLoot` preference travels in validated combat input; the server excludes players with it disabled from item attraction and collection, without changing XP/gold eligibility. Missing fields retain automatic pickup for older clients. The client renders confirmed inventory and never grants items or coins.

Boss equipment uses the live run's participant list at the lethal hit. The server
rolls a separate pool beside each player still in the scene and stores their
session ID as the recipient on every drop. Pickup checks the recipient before
attraction or collection. Per-session scene projection filters out other players'
personal drops before Colyseus replication. Completed scenes keep processing
pickups and expiry even when only fallen players remain. A fallen player can
collect their own boss equipment. Shared pickups still require a living player.

`runtime.ts` derives item ownership from the authenticated session. Trading also
checks village proximity to Marta, Bram or Iona and validates the command's `npcId` against that NPC's live wrapped range, even when merchant ranges overlap. Older commands without `npcId` retain nearby-trader selection. The existing merchant record contains Bram's inventory, gold and buyback under `craftsman`, committed atomically with Marta's state. Decoding older records moves regular gear to Bram without rerolling and preserves Marta's buybacks and gold. Item commands mutate a detached copy, save first, then
publish live state. `characters.ts` stores shared merchant state by world ID and
commits it with the character save in one SQLite transaction. Single-process
synchronous commands serialize competing buyers; the first successful transfer
removes the entry before another can buy it. World deletion deletes merchant state.
The existing protocol payload carries backpacks and merchant state without a
second transport. UI components remain controlled; host callbacks send commands.

Merchant state includes a persisted `refreshAt` deadline. The server checks it
against wall time every tick, replaces regular stock and gold from `freshMerchant`,
and retains all three merchants' buybacks. It saves before publishing stock or the system chat notice;
failed writes retain the old state and retry at the autosave cadence. Legacy merchants without a deadline
refresh once on load. Empty bottles use the existing resource stacking rules.

Verification: `packages/server/src/inventory*.test.ts` and
`tests/inventory.spec.ts` cover transfers, failures, migration, restart,
stacking, loot, unarmed casting and the replicated UI. `tests/auto-loot.spec.ts` covers the live setting, item pickup and reload persistence.
