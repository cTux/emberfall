# Combat and progression: implementation and coverage

[Feature map](../features.md). Links identify implementation and coverage; they do not claim a test was run.

## Tactics

Tactics: [UI-01](../specs/interface/hud.md#tactics),
[controlled window](../../packages/client/src/Tactics.tsx),
[structural contract](../../packages/core/src/contracts/tactics.ts),
[shared selectors](../../packages/core/src/tactics.ts),
[authoritative checks](../../packages/server/src/tactics.test.ts),
[healing checks](../../packages/server/src/tactics-healing.test.ts),
[persistence checks](../../packages/server/src/tactics-persistence.test.ts), and
[desktop interactions](../../tests/tactics.spec.ts).

## DOT Speed

DOT Speed: [equipped effects](../specs/item-rolls.md#item-02--equipped-effects-and-drops),
[ailment timing](../../packages/core/src/class-combat.ts),
[rule checks](../../packages/server/src/dot-speed.test.ts) and
[desktop presentation](../../tests/dot-speed.spec.ts).

## DPS meter modes and visibility

DPS meter visibility: [UI-03](../specs/interface/settings.md#ui-03--network-and-performance-feedback),
[saved preference](../../packages/client/src/preferences.ts), [HUD](../../packages/client/src/Arena.tsx)
and [toggle/persistence verification](../../tests/dps-meter.spec.ts).
The right-click menu selects damage done, healing done and damage received:
[meter UI](../../packages/client/src/DamageMeter.tsx),
[server accounting](../../packages/core/src/combat/meters.ts),
[accounting checks](../../packages/server/src/combat-meter-modes.test.ts), and
[desktop mode selection](../../tests/dps-meter-modes.spec.ts).

## Talents

The talent window gives Warrior, Ranger, Mage and Druid four specialization
columns, ten unlock rows, two ranks per node and twenty points at level 20.
The four action slots allow combinations across specializations. See
[PROG-03](../specs/progression.md#prog-03--talents) for the unlock, allocation
and party buff rules.

![Verified desktop capture of the Druid talent window with four specialization columns](../images/talent-redesign.png)

- Warrior can choose direct cleave, Bleed payoff, personal defense or tactical
  space and Power Shout. Repulse moves enemies. Warrior movement continues to
  be controlled by the player.
- Ranger chooses weapon shots, Poison, ranged cover or a persistent melee Boar
  with its own stun and recall.
- Mage has separate Burn, Arcane, Frost and summon effects. Arcane Black Hole
  pulls enemies in pulses. Frost builds Chill for a bounded Freeze. Fire
  Elemental brings a damaging fire aura into melee and Imp fires ranged volleys.
- Druid stays with Bear. Beastbond adds companion commands and taunt.
  Restoration heals allies and permanent companions. Trailwarden supplies
  movement routes, a slowing gate and a fallback team speed window for
  Clear Path. Sure Footing responds to damage and Route Memory extends this
  fallback while hostile player slows are absent from these encounters.

![Concept preview of the generated companion and talent ability artwork](../../packages/client/public/assets/talents/redesign/cast-effects.png)

See [art sources](../../packages/client/art-sources/talent-redesign/README.md).

[Mending Seed](../specs/progression.md#prog-03--talents) scales with the target's
Maximum Health and the caster's current Power. Its tooltip shows the caster's
Power contribution and modified reach in cyan. In the capture below, +10%
Range extends the base reach from 700 to 770 units. See the
[server healing checks](../../packages/server/src/talent-healing-targets.test.ts),
[server range checks](../../packages/server/src/talent-healing-range.test.ts)
and the [desktop party and companion scenario](../../tests/talents-healing.cases.ts).

![Verified desktop tooltip showing Mending Seed's current Power contribution and 770-unit range in cyan](../images/mending-seed-power-tooltip.png)

[Ability heals and barriers](../specs/combat.md#healing-and-barriers) can crit,
and barrier strength scales with the caster's Power. Challenge shows both
calculated barrier amounts before a critical roll. See the
[server support checks](../../packages/server/src/talent-support-scaling.test.ts)
and the [desktop heal and barrier scenarios](../../tests/talents-healing.cases.ts).

![Verified desktop tooltip showing both calculated Challenge barriers in cyan after equipping Power gear](../images/challenge-power-tooltip.png)

The [Fire Elemental aura](../specs/combat.md#combat-03--bear) uses the same
90-unit radius in the forest and training. See
[server damage and timing checks](../../packages/server/src/talent-damage-balance.test.ts)
and the [desktop training scenario](../../tests/talents.spec.ts).

![Verified desktop capture of the Fire Elemental aura reaching training dummies](../images/fire-elemental-aura.png)

The level 17 ailment-cap talents raise each owner's cap from 5 to 10 or 15
stacks on each target. Weapon hits and talent effects share that cap. See
[combat rules](../specs/combat.md#combat-01--attacks-and-ailments) and the
[authoritative regression tests](../../packages/server/src/debuff-cap-talents.test.ts).

![Verified desktop capture of Savage Wounds at rank 2, showing the two Bleed caps](../images/debuff-cap-talents.png)

## Explicit parties

Explicit [parties](../specs/worlds/parties.md#party-01--explicit-parties) use
[server membership and independent runs](../../packages/server/src/parties.ts),
[authoritative tests](../../packages/server/src/parties.test.ts) and
[browser verification](../../tests/parties.spec.ts).
