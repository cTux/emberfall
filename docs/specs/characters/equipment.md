# Classes and equipment

[Back to Characters and saved progress](../characters.md).

## CHAR-02 — Class selection

The wardrobe opposite the village portal switches between warrior (default), ranger, mage, and druid, only while in lobby and outside the departure countdown. Existing character saves migrate to warrior; each class keeps independent level, XP, health, playtime, and talent allocations under the same character identity (the Steam account). Switching is server-validated by proximity and saved before it becomes visible.

## CHAR-04 — Equipment (new runtime)

The Enchanting station, Scroll desk and Smithing anvil use the inventory item
tooltip layout for picker previews and keep it visible at the same width after
selection. Current stats, rarity, stars and item location appear before the service
action. Enchanted stats appear in cyan alongside the other stats, including in
inventory tooltips.

### Mage scrolls and enchanting

Iona the Mage sells Power scrolls for 20 gold each. A living character can
right-click a Power scroll in the backpack to consume one and gain +1 Power for
10 minutes. The green-bordered icon uses the same presentation as debuffs.
Using another Power scroll resets its timer to 10 minutes and keeps the total
bonus at +1 Power. Different scroll buffs can coexist and expire independently.
The active class keeps its remaining buff time when leaving or switching classes.

Use the Mage's Tower doorway or its outdoor enchanting station with E or left
click while in range. Choose a piece of equipped or backpack gear and pay 50 gold to roll
one random stat from that gear type's eligible stats at its rarity. The enchant
adds to the item's existing stats and can duplicate one. Re-enchanting costs
50 gold and replaces the enchant with a fresh roll, which can produce the same
stat. Anvil stars continue to improve the original stats. Enchants persist with
the item through storage, trade, equipment changes and reloads.

![Verified desktop enchanting window showing a rolled stat and the reroll price](../../images/mage-enchanting.png)

### Scroll desk base-stat rerolls

Use Iona’s outdoor Scroll desk with E or left click while in range. Choose
equipped or backpack gear and pay 50 gold to replace its base stat rolls.
The desk rolls from the gear type’s normal pool at its current rarity, so it
can roll the same stats. The item keeps its identity, rarity, stars, intrinsic
bonuses and enchantment. Stars apply to the new base rolls.

![Verified desktop Scroll desk showing the new base stat and the retained enchantment](../../images/scroll-desk-reroll.png)

### Anvil improvements

The Smithing anvil beside the Workshop opens with E or left click within the
village interaction radius. Choose item opens the anchored square-icon
grid as action-bar ability selection. Choose any equipped or backpack gear,
including another class's gear; consumables and resources are excluded. Stored
gear must first be withdrawn. Selection shows the item, current stars, current
and next stats, gold balance and the next price.

Every item starts at zero stars. Each Improve adds one star, up to five, costing
10, 20, 30, 50 and 100 account gold respectively (210 total). Each star adds 10%
of the original intrinsic and rolled numeric stats: the multiplier is
`1 + stars * 0.1`, reaching 1.5 at five stars. Base rolls and definitions remain
unchanged. Damage types and class restrictions remain the item's existing rules.
Increasing maximum health does not heal the player. The UI disables upgrades
when gold is insufficient, the item is capped, the player is unavailable or out
of range. The server independently validates these conditions and ownership,
rejects stale star counts and saves the item and gold before publishing them.
Stars survive equipping, storage, trade/buyback, class switching and reloads;
old saves without stars read as zero. Resale prices keep their existing formula.

![Verified desktop anvil improvement window](../../images/anvil-improvement.png)

Coverage: [upgrade rules and save failures](../../../packages/server/src/item-improvement.test.ts),
[session validation](../../../packages/server/src/anvil-commands.test.ts),
[SQLite restart](../../../packages/server/src/item-roll-persistence.test.ts) and
[desktop picker and upgrades](../../../tests/anvil.spec.ts).

Each class starts with exactly one equipped item: its sword, bow, fire staff or
nature staff. Equipment is saved independently per class. Older saves without
equipment receive that class's starter weapon; explicitly empty slots stay empty.
The nine slots are weapon, gloves, helmet, body armor, leggings, boots, amulet,
off-hand and ring. Off-hands accept class-appropriate shields, quivers, orbs and
nature focuses. The 20-slot backpack is saved independently per class. Older saves receive an
empty backpack. New entries are limited to 20 slots; consumables can still join an existing stack when full. Purchases and unequipping reject a full backpack. Full players do not attract item drops. Nearby players can collect shared drops, and personal boss equipment stays reserved for its owner. Existing saves above 20 entries remain readable and accessible until cleared, without accepting new slots. Right-clicking compatible gear equips it, returning the old item
to the backpack; dragging backpack gear onto a compatible equipment slot does the
same. Wrong-slot items, class-incompatible gear and consumables are ignored by
equipment drops. Right-clicking equipment unequips it. Totals update immediately
from confirmed equipment. Removing the weapon disables its default attack.

Forest enemies roll equipment chance and counts by enemy type as specified in
[COMBAT-05](../combat.md#combat-05--rewards-and-damage-accounting). Successful item
rolls choose weapons, armor, jewelry and class-specific off-hands. New gear rolls
rarity and stats according to [ITEM-01-03](../item-rolls.md); existing intrinsic stats
are retained; prices now reflect rarity and rolled stats.
Training grants no loot. Item pickup is automatic by default and can be disabled in Settings → Gameplay; XP and gold remain automatic.
Consumables stack by type; right-click consumes one. Health potions restore 25 HP,
clamped to maximum HP, and are not consumed at full health or while dead.

Marta, Bram and Iona each have a shared backpack and independent gold balance per world,
initially 5000 gold each. Marta stocks five health potions and 200 empty bottles
at 1 gold each. Bram stocks one independently rolled item of every droppable gear
definition. Iona stocks five Power scrolls. Empty bottles are crafting resources that stack to 200; they cannot
be consumed or equipped. Every 30 minutes, each merchant's regular stock and gold
reset to these initial amounts, preserving each merchant's buybacks. The shared
refresh deadline persists across restarts; overdue stock refreshes once when
loaded. Each merchant's successful refresh posts a yellow world system message.
Existing regular gear stock moves from Marta to Bram with IDs and rolls preserved;
Marta's existing gold and buybacks remain accessible. All three merchants buy any
backpack item and offer the same trading controls.
Gear prices rise with rarity and rolled stats; see [ITEM-04](../item-rolls.md#item-04--gear-prices).
Buy shows regular stock; Buyback shows that merchant's latest 20 sold
entries, newest first, shared by everyone in the world. Older entries expire.
Sold items never enter regular stock. Sell all, beside the player's gold balance,
sells every backpack item (including consumable stacks) in one atomic action;
equipped items remain equipped. If the selected merchant cannot afford the entire sale, nothing changes.
Right-click sells one player item or buys one merchant item. Hold Shift to trade
up to 10 items from the selected stack; hold Ctrl to trade the whole selected stack,
including Buyback. Ctrl takes priority when both are held. Enter/Space and vendor
drops use the same modifiers. The listed per-item price scales with the quantity;
the entire trade is rejected if the buyer lacks gold or inventory space.
Each transfer updates both inventories and gold balances
atomically. Insufficient gold, stale items, incompatible gear and trading outside
the selected merchant's village interaction range are rejected without changing saved state.
Merchant stock and gold survive restarts for worlds that still exist.

All equipped items contribute to one shared stat calculation. Weapons supply
power, attacks per second, automatic/manual range, damage type and critical stats;
other gear can add power, cadence, range, health and armor. Gear cadence and talent
speed bonuses add into one recovery rate for both attack and talent ability
cooldowns, as defined in [PROG-03](../progression.md#prog-03--talents). Characters retain
innate 100 maximum health, plus gear bonuses. Armor starts at
zero and mitigates incoming damage by `armor / (100 + armor)`. Unequipped
characters cannot attack. The server owns equipment and combat results.

Inventory has Equipment and Stats tabs in the external left rail used by Codex
and NPC windows. The backpack and gold stay visible in both tabs. Equipment uses
equal square cells in the base three-column, four-row layout, with consistent gaps
and aligned edges; each equipment cell is 1.2 times the backpack cell per side.
Stats shows calculated totals including equipped bonuses, without duplicate
“Bonus…” rows.

The Stats tab shows one Range row for the current targeting mode:
automatic targeting uses automatic range, and manual targeting uses manual range.

Starter weapons retain existing power/range/cadence and have a 5% critical chance
for 150% damage. Warrior damage is physical, Mage fire, Ranger poison and Druid
nature. Each direct hit rolls independently; splash scales from weapon power and
can crit. Ailment ticks and Bear attacks do not inherit weapon critical rolls.
