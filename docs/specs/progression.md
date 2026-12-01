# Progression without interruptions

Status: implemented automatic per-class leveling and paragon progression. This document replaces the suggestion to choose one of three upgrades on each run level.

## PROG-01 — Uninterrupted progression

Automatic level and XP grants must not require the player to stop playing, open a selector, make an upgrade choice, or confirm a reward. Talents are a voluntary configuration exception: players may spend earned points from N at any time; no level-up opens the window or waits for spending. Moving the selector to a small panel while combat continues still requires a choice and does not meet this requirement. A teammate's progression must not pause the shared game or wait for a party vote.

Any future progression feedback must leave movement, targeting and attacking available. Optional information may be shown without taking focus or requiring dismissal. This constraint concerns progression; existing voluntary settings, wardrobe selection, portal readiness and exit dialogs remain separate features.

## Current behavior

- XP is granted through kill credit and shared pickups. The server automatically spends XP on level-ups without an upgrade offer.
- Level, paragon, unspent XP and talent allocations are saved independently for each class, surviving death, scene returns, class changes and reconnects through the existing save lifecycle.
- In the new runtime, each gold pickup adds one coin to its account's shared Storehouse balance without a prompt. Coins can be spent or earned through optional Innkeeper trading in the new runtime.
- The wardrobe changes class in the village. It is not a progression reward flow.

See [characters](characters.md) and [combat rewards](combat.md#combat-05--rewards-and-damage-accounting) for implemented rules.

## PROG-02 — Automatic levels and paragon

New characters start at level 1, paragon 0. The next level-up requires
`50 * 2 ** (level + paragon - 1)` XP: 50, 100, 200, and so on. Every affordable
level-up is applied, retaining fractional unspent XP. Normal level stops at 20;
further level-ups increase paragon without a cap, continuing the exponential curve.
Level-ups do not change health, stats or abilities.

Older saves without paragon start at 0; legacy levels above 20 become level 20
with the excess added to paragon. No other progress is reset. The existing
five-second autosave, disconnect and shutdown policy applies to all progression.

Party cards show a thin XP bar beneath health with current/required XP. The
normal level and, when positive, paragon level are visible. The client only
displays server-confirmed progress and uses the shared requirement formula.

## PROG-03 — Talents

Each class has four specialization columns and ten rows, one node per column
per row. The first row is available immediately. Rows then unlock at levels
3, 5, 7, 9, 11, 13, 15, 17 and 19. Both ranks cost one point each. No node
requires another allocation. An extension that names an ability takes effect
when that ability is used. At level 17, Warrior can learn Bloodletting Mastery,
Ranger can learn Concentrated Venom, Mage can learn Stoked Flames, and Druid can
learn Savage Wounds. The corresponding damage ailment keeps up to 5 stacks
per owner and target at rank 0, 10 at rank 1, and 15 at rank 2.

The earned budget equals normal level, including one point at level 1 and
20 at level 20. Paragon adds no points. Opening N and spending points are
voluntary. A level-up keeps movement, targeting and attacking available.
Active abilities are learned at rank 1 and improved at rank 2. The four action
slots can independently equip learned abilities, and duplicate assignments
share the ability's server cooldown. Left-click or F2 opens the picker and
RMB toggles auto-cast per ability. With Auto-attack enabled, toggled party
buffs cast when ready without requiring a weapon or enemy target. Manual
and automatic casts share the same cooldown. Training uses the same combat
rules and grants no rewards.

The talent tree and action-bar tooltips show effect durations for both ranks of
temporary abilities, including summons, buffs, debuffs, barriers and fields.

The standard active-talent base cooldowns are 6, 9, 11 and 14 seconds for
talents that unlock at levels 3, 5, 11 and 13, respectively. Repulse uses
10 seconds, Arcane Black Hole uses 16 seconds, and Summon Imp and party buffs
use 30 seconds. Damage talents scale with Power. Delayed area attacks such
as Meteor and Poison Flask also add their named ailment when they hit.

Mending Seed heals an injured target for 8% of its Maximum Health plus 1.5×
the caster's current Power at rank 1, or 12% plus 2× Power at rank 2. Power
includes equipment and active Power buffs at cast time. The heal has a minimum
of zero. Budding Life applies its low-health bonus to the combined amount.
Mending Seed and Renewal can select an injured target within 700 units before
Range modifiers. Both manual casts and Defensive Tactics use that modified reach.

| Class   | Specializations                                             | Party buff, rank 1 / rank 2                                 |
| ------- | ----------------------------------------------------------- | ----------------------------------------------------------- |
| Warrior | Weapon Mastery, Bloodletting, Guardian, Battlefield Command | Power Shout, +1 / +2 Power                                  |
| Ranger  | Marksmanship, Venom, Fieldcraft, Boar Handler               | Precision Call, +2.5 / +5 percentage points Critical Chance |
| Mage    | Fire, Arcane, Frost, Summons                                | Scholar’s Insight, +25% / +50% personal XP                  |
| Druid   | Elemental, Beastbond, Restoration, Trailwarden              | Vital Canopy, +10% / +20% Maximum Health                    |

![Verified desktop capture of Vital Canopy with its auto-cast border and active cooldown](../images/party-buff-autocast.png)

![Verified desktop tooltip showing the 15-second Vital Canopy duration for both ranks](../images/party-buff-duration-tooltip.png)

Party buffs select the caster and nearby living party members and eligible
permanent companions when cast. Selection checks each combatant's own
position with a 1,000-unit wrapped range. Buffs last 15 seconds and have a
30-second base cooldown with a 22.5-second floor. A stronger same-name rank
replaces a weaker rank, an equal rank refreshes, and a weaker rank cannot
refresh a stronger one. Mage XP applies at the grant event to the player
receiving kill credit or shared-shard XP, including fractional amounts.
Temporary Maximum Health adds the difference to current and maximum HP.
On removal it subtracts the temporary portion and leaves living targets at
a minimum of 1 HP. The temporary Imp receives no party buff.

At the village bullseye, a reset costs one account coin per normal level and
clears ranks and equipped actions after a successful save. Allocation version
3 refunds previous talent trees once for every saved class, including on first
load of an old character. It keeps identity, levels, Paragon, XP, equipment,
inventory and account currency. Invalid ranks, cross-class allocations and
over-budget saves are rejected or refunded by the existing validation path.

See the combat feature guide for the specialization effects and artwork.

## Acceptance for any future implementation

1. Cross a progression threshold while moving and attacking: inputs continue, no modal or choice appears, and rewards do not wait for confirmation.
2. Cross multiple thresholds or earn rewards during a reconnect: each server-owned grant occurs once without an input prompt.
3. With two clients, one player's progression does not pause or block the other.
4. Optional feedback does not steal keyboard focus, obscure necessary threat information, or require dismissal; reduced-motion preferences apply.

Coverage: [server progression tests](../../packages/server/src/progression.test.ts)
and [XP HUD and rejoin scenario](../../tests/progression.spec.ts). These references
describe coverage; execution evidence is reported separately.
