# Combat, enemies and rewards

Status: implemented baseline. Goal: Responsive class combat with authoritative damage, cooperative scaling and clear threats. See [technical design](../design/simulation.md).

For combined dimension, difficulty, enemy-type and party factors, see the
[difficulty reference tables](../reference/difficulty.md).

## COMBAT-01 — Attacks and ailments

The one-second bleed, poison and burn cadence below is their base interval.
[DOT Speed](item-rolls.md#item-02--equipped-effects-and-drops) increases their tick
frequency for players and Bear, including talent-applied ailments. Wound-consuming
talents include DOT Speed when valuing remaining whole intervals of damage.

With auto-target enabled, automatic ranged base spells wait for a living enemy
within the equipped weapon's range before starting a cast or cooldown. Entering
range after the cooldown is ready launches immediately. Client animation uses
the same target eligibility; already-fired projectiles can finish after the
target leaves range. Cursor-aimed casts and Warrior swings retain their cadence.

Warrior keeps its 5-damage slash. Ranger and Mage each launch two base-spell projectiles; Druid launches one projectile aimed around the cursor or the target selected by Offensive Tactics (nearest by default), with 6 degrees between adjacent projectiles. The shared spread formula centers odd counts on the aim (three: -6, 0, +6 degrees) and even counts around it (two: -3, +3; four: -9, -3, +3, +9 degrees). Projectiles maintain their launch direction until impact; Druid bounces track each selected target. Ranger arrows deal 5 damage and pierce with a 1000-unit travel limit. Mage fireballs travel up to 250 units with auto-target enabled; each impact deals 3 direct damage and explodes in a 100-unit radius for 1 damage to other enemies. The direct target receives no explosion damage from that projectile. All four classes have a one-second base attack cooldown. Bleed, Poison, and Burn have a 10% base proc chance, deal 1 damage per stack per second, and expire five seconds after the last successful application. Each owner can keep up to 5 stacks of that ailment per target. The matching [level 17 talent](progression.md#prog-03--talents) raises the cap to 10 at rank 1 and 15 at rank 2. Weapon and talent applications share the cap and still refresh their timer at the limit. Bear uses the Bleed cap of its Druid owner. Damage over time credits the owner of each ticking stack group.

Druid launches one root projectile with a 250-unit travel limit when auto-target is enabled. It hits its main target, then bounces up to three times to the nearest living enemy within 250 units of each impact, using wrapped distance and excluding every previously hit target. The same projectile stays visible between impacts, with artwork at half its previous size and an unchanged 4-unit collision radius. Each bounce tracks its selected target, skips other enemies and ends if that target dies or no eligible next target remains. After the fourth hit it ends. All hits deal full weapon power (3 damage with the starter staff before critical hits). Surviving ordinary enemies receive one root stack that slows movement by 10% for 5 seconds. Further hits refresh expiry to 5 seconds after the latest hit without adding stacks or duration. Roots deal no damage over time and do not affect bosses; bosses still take impact damage. Root kills use the shared XP, loot, and boss-completion paths.

Auto-attack controls when the base attack fires. Auto-target controls its direction, using Offensive Tactics when enabled and the cursor when disabled. Sword auto-target includes enemies whose collision bodies intersect blade reach. During each 260 ms swing (1000 ms base cooldown), the attack faces its current aim immediately. The slash trail stays within the forward hit area, and the server checks every enemy collision body against that half-disc, including its edges and forest wrapping. An enemy can take 5 damage only once per swing, even if it enters late or aim changes. The sword animation uses the server swing phase. Ranged cast poses face the launch direction through the cast, and projectile spread is centered on that direction.

## COMBAT-02 — Encounters and scaling

Enemies target the nearest living forest player using wrapped distances. Shared deterministic steering routes around nearby trunks, and a wrapped spatial grid separates bodies according to their radii (8–16 units). Each successful non-boss spawn checks a 5% elite roll, then falls back to normal. Enemy base HP/damage are Skeleton 10/3, Runner 10/3, Brute 30/9 and Caster 7/3. Normal, Elite and Boss multiply both attributes by 1, 3 and 10; Easy, Medium and Hard multiply both by 1, 2 and 4. The village portal offers all three difficulties, defaulting to Easy. Elite health bars remain yellow. Each additional player in the forest multiplies enemy HP by 1.75 and dropped XP by 1.2: with N scene members, the multipliers are `1.75 ** max(0, N - 1)` and `1.2 ** max(0, N - 1)`. Three players give 3.0625 times HP and 1.44 times dropped XP. Village players and companions do not count; dead scene members do. Existing enemies and pending spawns adjust on membership changes while retaining their health percentage; new spawns, elites and bosses use the same HP multiplier. XP drop amounts are fixed at death, shared with every living scene player on collection, and saved without rounding; the existing 1 XP kill credit is unchanged. Skeletons move at 64 units/second, small slime runners at 104, large bear brutes at 40, and ranged eye casters at 54. These base movement speeds are exposed in core’s `enemyKindAttribute` config. Easy, Medium and Hard multiply movement speed by 1, 1.05 and 1.15 respectively, independently of HP/damage and enemy type. Roots applies its slow after difficulty scaling. Melee and projectiles use the attacking enemy's configured damage, with a one-second per-player damage cooldown. Projectiles retain their launch-time damage even if their owner dies. Melee windups are 500–1000 ms: a ground circle fills red before damage, and targets outside its range are not hit. Missed attacks resume chasing. Casters stop within 210 units, wind up for 900 ms and fire red projectiles at 210 units/second toward the marked location. Projectiles use swept substeps, wrap, collide with trees and players, and expire after 2.5 seconds. All enemy spawns, including bosses, have a one-second red zone before becoming solid; occupied spawns wait until their space clears. The server owns attacks, damage, deaths, votes, membership and deadlines. Enemy spawning is bounded at 160 per scene; network state uses Colyseus schema deltas, not a large-horde scalability claim.

Non-boss spawns roll once: 10% brute (3x HP), 10% caster (0.7x HP), otherwise regular skeleton/fast melee. Archetype HP comes from the same base-attribute config for every type; The Hollow Warden is a Brute Boss with 300 HP and 90 damage on Easy before party HP scaling. Debuff icons and stack counts appear above enemy health bars. All classes use distinct supplied character sprites, walking and attack animations. Optional talent effects follow [PROG-03](progression.md#prog-03--talents).

Swamp and Desert add registered enemies and abilities, with dimension modifiers
composing with the type, difficulty and party factors above; see
[SCENE-07](scenes/forest.md#scene-07--dimensions). Their ground attacks use the
existing telegraph/body overlap path, while volleys use the shared capped
projectile collection and launch-time damage. Training retains base behavior.

## COMBAT-03 — Bear

Each Druid has a permanent companion named Bear in village and forest, with its own health bar and 1.5x the player's maximum HP. By default, Bear targets and chases the nearest living enemy within 200 units of its owner, using its 75-unit forward slash geometry and the owner's equipment-derived damage and cadence. Bear moves at player speed for chasing, returning, and dodging in both areas. Bear approaches an 80-unit gap instead of the enemy center, retreats to restore that spacing when enemies close in, and prioritizes escaping telegraphed attack circles and sidestepping projectiles predicted to pass within 30 units in the next 0.35 seconds. Bear chooses its target and movement destination once per second, then moves smoothly toward that point; short warnings between decisions, hazards, and blocked escape routes can still damage Bear. Movement retains tree avoidance; village buildings, wardrobe and torch posts do not block the companion. A companion created, resurrected or teleported inside a trunk can move out without entering trees from outside. Its walking animation plays only while it moves. Beyond its selected combat radius (200 units by default) of wrapped distance from its owner it stops attacking and returns; within 20 units it resumes hunting on its next decision. Beyond 500 pixels it immediately teleports to its owner, using wrapped distance in both areas. Party healing abilities can target living injured Bears, comparing their health percentage alongside players and using each Bear's position for range. Enemies can target and damage Bear with melee and projectiles; death schedules full-health resurrection at the owner exactly five seconds later. A dead owner suspends hunting. Companion state is temporary, server-owned Player state, interpolated in snapshots and repositioned on area transfers; character saves continue to persist class progress, with fresh Druid progress added automatically to older saves.

In the new runtime, Warrior has a 75-unit base slash range. Bear inherits the player's equipment stats, including power, attack speed, critical chance and multiplier, and armor, with physical damage, a base 75-pixel claw range and 1.5× the player's maximum HP. Bear moves at player speed. Each claw hit has a 10% chance to inflict the same stacking five-second bleed as Warrior; damage and bleed credit the owner. An unarmed owner gives Bear no weapon attack. Tactics (T) can change the owner hunt/return radius, target priorities, stance and hazard avoidance; see [UI-01](interface/hud.md#tactics). The 80-unit spacing, decision timing, 500-unit teleport tether and resurrection rules remain the same.

Beastbond grants Bear commands including Pounce and Pack Howl. Pack Howl
taunts eligible enemies toward Bear for a limited duration and gives Bear
a temporary barrier. It keeps Bear's base size, health and claw range.

A Ranger can learn Boar Bond for a persistent melee Boar. A Mage can learn
Elemental Bond for a persistent Fire Elemental and separately summon a
temporary ranged Imp. The Fire Elemental deals fire damage to every enemy within
90 units once per second while hunting with an armed owner. The aura travels
with the Elemental and stops while it is dead, recalled or passive. The Ember
Aura talent increases the pulse damage and adds an ongoing slow. Bosses take
the aura damage and are immune to the slow. Aura damage credits the Mage's
Fire Elemental meter entry in the forest and in training.

The Imp fires once every 1.25 seconds when in range and its hits count under
Imp on the damage meter. Its summon lasts 14 seconds at rank one and 20 seconds
at rank two, with a 30-second base cooldown.

Boar, Fire Elemental and Imp, like Bear, can walk through village fixtures.
They steer around tree trunks while following their owner or chasing a target.

Persistent companions can be healed and can receive compatible party
buffs at their own positions. Imp is temporary, and the owner's party
buffs are excluded from its launch-time damage snapshot.

## COMBAT-04 — Training

The lobby has two training clearings: one skeleton dummy on the west side and six in a 1/2/3 triangle on the east side. Each has 1,000,000,000 HP, replenished to full every second by the server. Dummies never move or attack and award no XP or loot. Player attacks, ailments, projectiles, and the companion use the same combat handling as the forest. In the new runtime, each area has a 270-unit horizontal radius and a 229.5-unit vertical radius, with no ground fill or circle outline. Lobby auto-attacks and companion hunting start only while the player's feet are inside either area and stop on leaving; already-fired projectiles and ailments can finish. Forest combat is unchanged. Training state is shared within each world and separate from the forest scene.

## COMBAT-05 — Rewards and damage accounting

Combat presentation includes sword sparks, enemy attack sparks and short red blood bursts for damaged players and enemies. Killed enemies drop a glowing, gently hopping experience orb and independently have a 10% chance to drop a gold coin. Server-owned drops are collected within 22 units after a 300 ms initial hop. Picking up shared drops removes them for everyone. Each experience orb grants its death-time amount (1 XP solo, multiplied by the party XP factor) to every living forest player, regardless of distance. Dead players and players in the lobby receive no pickup XP; new-runtime gold grants one saved coin to its collector (original-runtime gold remains visual only; existing kill XP is unchanged). Drops remain collectible after boss defeat, expire after 60 seconds, and are capped at 512 per scene. Glow textures are cached, offscreen drops are culled, and blood rendering is limited to 80 recent hit events.

Normal and Elite kills in combat scenes have a 4% and 15% chance, respectively, to roll an equipment count. Their equipment drops are shared. Normal uses a 1% item-count roll. Elite rolls an integer percentage from 50 to 150 inclusive.

When a boss dies, every player still in that scene gets an independent roll of one to five equipment drops beside their character. Fallen players and players in reconnect recovery also qualify, regardless of damage contribution or distance from the boss. Each pool is visible and collectible only to its owner, including while the owner is down. If the owner's backpack is full or Auto-loot items is off, their items stay reserved until collected or expired.

Verified desktop gameplay showing Bravo's personal drops beside the return portals after Alpha collected their own pool.

![Bravo's reserved boss loot beside the return portals](../images/personal-boss-loot.png)

Each boss pool rolls an integer percentage from 100 to 500 inclusive. For both Elite and boss rolls, each full 100% guarantees an item. The remainder rolls for one more, so 350% means three or four items with equal probability. Each item independently selects gear, including all four weapons, and rolls rarity and stats ([ITEM-01-03](item-rolls.md)). The scene drop cap applies. Gear pickup grants it to the collector's backpack when space is available. Training never rolls or grants drops.

Experience shards, coins and shared equipment attract after the initial hop toward the nearest eligible living forest player within 140 units, moving at 280 units/second. Personal boss equipment uses the same attraction rules for its owner. XP pickup rewards all living scene players. Separately, the credited killer receives 1 XP at death; Bear damage credits its owner. Training grants neither reward. In the new runtime, gold grants one coin to its collector, saved in the account Storehouse and shared across classes; original-runtime gold remains visual only. The new runtime supports optional Innkeeper trading (CHAR-04).

DPS is actual enemy damage over the previous five seconds divided by five, including ailments and Bear and excluding overkill. It returns to zero after five seconds without damage.

Positive hits deal at least 1 damage after scaling and mitigation, capped by the
target's remaining HP. Fully absorbed hits and zero-damage effects emit no damage
number. Floating numbers round to whole numbers with a minimum of 1 for positive
damage, including finishing hits against targets with less than 1 HP remaining.

In the new runtime, players, enemies, training dummies and Bear have one circular damage hitbox centered on the whole visible model. Its diameter matches the rendered model size (48 units for players and Bear; 32–68 for enemy archetypes). Projectiles and melee overlap these bodies using wrapped geometry in both forest and training. Debug mode draws the same damage bodies without feet or projectile terrain overlays. Movement separation and terrain avoidance retain their existing rules; player movement still passes through scenery. Decorative scenery remains non-damageable.

## New-runtime equipment

In the `*-new` runtime, [CHAR-04](characters/equipment.md#char-04--equipment-new-runtime)
defines gear-derived power, attack speed, Range, armor and typed critical damage.
Range scales melee and cast reach, projectile travel, bounce distance, and
compatible effect sizes such as fireball explosions.
The values above describe starter weapons before critical hits. The same shared
hit path applies in training and forest; existing ailment and companion rules
remain separate from weapon critical rolls.

## Healing and barriers

Each hit that deals damage from a player's weapon or damaging talent can trigger
Lifesteal, including a killing blow. Companion damage and timed ailment ticks
cannot trigger it. A successful roll heals the living attacker and counts
toward their healing total. The chance uses gear equipped when the hit lands.
This item heal always uses 1% of current maximum HP
before the missing-HP cap, independent of critical hits and healing bonuses.

Ability heals and damage-absorbing barriers use the caster's Critical Chance
and Critical Damage multiplier. Each healing pulse rolls separately. Shared
Roots transfers a portion of the effective Mending Seed heal. Potions and
passive Health Regen use their normal amounts.

Barriers with a Maximum Health term also gain `0.2 × caster Power` per
percentage point of that term, before a possible critical multiplier. For
example, rank-one Challenge grants `8% of your Maximum Health + 1.6 × your Power`.
Overflow converts actual overhealing into a barrier up to a Power-scaled cap,
then rolls for a critical barrier. Both player and companion barriers use these
rules in training and the forest.

## Acceptance

- A Warrior swing hits each overlapping enemy at most once during its active window, including late entrants and bodies across a seam.
- Ranger and Mage fire two straight projectiles with centered spread; Druid fires one. Fireball splash excludes its direct target; the root projectile stays visible through up to three bounces within 250 units of each impact, never repeating a target, for full damage, refreshing a single five-second 10% slow only on ordinary enemies.
- Ailments stack and refresh expiry without recursively applying ailments. Latest applicator receives ailment kill credit.
- Three forest members produce 3.0625× enemy HP and 1.44× dropped XP; village members and Bear do not count, dead scene members do. Membership changes preserve enemy health percentage.
- Telegraphs precede spawns and attacks; moving outside melee range avoids a hit. Boss death alone completes the encounter.
- Bear obeys chase/return/teleport boundaries, takes damage and resurrects after five seconds; a dead owner suspends hunting.
- Training uses the same attack paths, starts new attacks only inside its zones, and grants no XP or loot.
- Pickup removes a drop for everyone; dead/village players gain no pickup XP and fractional XP survives saving.

Evidence: [classes.test.ts](../../packages/server/src/classes.test.ts), [enemies.test.ts](../../packages/server/src/enemies.test.ts), [training.test.ts](../../packages/server/src/training.test.ts).
