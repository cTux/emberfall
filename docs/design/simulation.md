# Authoritative simulation

The server applies Health Regen once per player every five seconds after scene
combat. The tick uses current maximum HP and the total rate from character stats.
Timing belongs to the live player and restarts on resurrection. Passive
regeneration updates HP directly and does not enter combat healing totals.

Ability heals and barriers use the authoritative combat random source and the
caster's resolved stats. Scheduled effects retain the cast's stats and roll
when each effect lands. Healing totals count HP restored, while Overflow uses
the portion of the resolved heal above missing HP. Companion barriers use the
owner's Power and critical stats and their existing companion absorption state.

DOT Speed (`dotSpeed`) is an equipped percent affix. Damage-over-time application
stores `Debuff.tickIntervalMs` using the owner's summed bonus and the ailment's
base interval. `tickDebuffs` advances by that stored interval, including catch-up
ticks through expiry; absent interval metadata retains the base cadence. Refreshes
retain cadence. Consuming wounds scales remaining damage by the stored interval.
Roots, silence and scheduled talent effects do not use DOT Speed.
Weapon and talent applications share the same per-owner Bleed, Poison and
Burn cap. A successful application refreshes the timer even at the cap.

Status: implemented. Implements [village/scenes](../specs/scenes-and-village.md), [combat](../specs/combat.md), and the combat side of [controls](../specs/interface/controls.md#ui-02--combat-controls).

## Ownership and tick order

`simulation.ts` retains public exports while `core/src/simulation` owns focused
systems. `forest.ts` orders membership scaling/pause, pickups, companions,
spawning, ailments, player combat and enemy combat before boss completion.
`player.ts` is shared with training; `melee.ts` owns swing deduplication.
Companion decision caching is separate from lifecycle/movement, and the same
catalog-derived enemy view is passed to spawning and enemy combat each tick.

`class-combat.ts` preserves the public combat exports. Its implementation lives
in `core/src/combat`: ability selection, damage/rewards, ailment ticking, weapon
hits, projectile motion and projectile lifecycle each have one module.
`talent-ailments.ts` owns talent ailment application and kill spreading; it does
not import damage resolution. Talent execution imports the damage module
directly, so damage and talent execution no longer form a dependency cycle.

`talent-effects.ts` preserves the public talent exports. The `talents` directory
separates transient state/scheduling, effect primitives, passive triggers, cast
targeting and four active mechanic handlers. `configs/talentCast.ts` declares
slot-to-mechanic routing and targeting defaults; the cast dispatcher resolves
inputs once and invokes the selected handler. Scheduled callbacks retain the
same owner, generation and class checks, including reset cancellation.

[worlds.ts](../../packages/server/src/worlds.ts) consumes validated player input on the 50 ms tick. [scenes.ts](../../packages/server/src/scenes.ts) ticks shared village training, reconciles readiness and advances forest state. [simulation.ts](../../packages/core/src/simulation.ts) owns combat, pause/resume, scaling and companions. [class-combat.ts](../../packages/core/src/class-combat.ts) owns ranged shots, ailments, the shared hit/reward path and DPS history. [enemies.ts](../../packages/core/src/enemies.ts) owns archetype stats and deterministic steering.

These functions are in `core`, alongside separate contracts and pure geometry entrypoints. Those portable layers never import content or gameplay rules. Config utilities select enemy types, roll equipment drops and counts, and calculate HP/damage using type and difficulty multipliers. Server and client use the same attribute and prediction helpers. Only the server executes authoritative enemy AI, damage and reward decisions. Client visuals must not run a second combat simulation.

## Registered content

These kernels consume core's initialized catalog. Classes resolve registered
abilities and optional companions; abilities and enemies dispatch through
supported mechanic families. Selected kernels accept a context for isolated
extension tests, while the live game uses the default bundled composition.
Shared forest/training paths, spawn/reward ordering and server authority remain
intact. See the [mod design](mods.md).

Each ready game context owns a `random` function. Shared hit resolution, loot,
spawn selection and talent callbacks use that context, including callbacks that
run after the cast. Training accepts the same context and still exits before
death rewards. Default gameplay uses `Math.random()` with the existing draw
order and probability boundaries. Injected sources isolate outcome tests; UUID
generation and host timing remain outside this seam. Coverage lives in
`packages/server/src/random-context.test.ts` and core's `random-source.test.ts`.

## Scene states

```mermaid
stateDiagram-v2
  [*] --> Voting: create scene near portal
  Voting --> Countdown: every member ready
  Countdown --> Voting: readiness lost
  Countdown --> Active: five seconds elapsed
  Active --> Active: timer ends / boss appears
  Active --> Ended: boss dies
  Ended --> [*]: final participant returns
```

Electorate changes invalidate the countdown and readiness is reconciled against current membership. Forest accepts the shared Easy, Medium and Hard difficulty values. Scene creation copies the validated command difficulty into authoritative state; spawning, damage and client health displays reuse the registered 1×, 2× and 4× multipliers. The Portal uses `emberfall-new.portal` in localStorage to prefill both creation forms. It checks the saved values against the supported dimension and difficulty IDs and falls back to Forest and Easy. The replacement form is tied to the current scene ID. Submitting the form sends the existing scene creation command with the selected values. Late entry uses the existing active scene and deadline. Return portals close further entry; scene replacement is allowed only when no living participants remain and the scene is not voting/countdown.

`pausedAt` suspends active scene progression when no living forest player remains. Resuming shifts relevant deadlines by the pause duration: boss timer, spawns, attack windows, projectiles, drops, debuffs and companion timing. A living village player does not keep the forest running. A disconnected participant remains part of the retained session during recovery; do not equate a missing socket with scene departure.

## Geometry and attacks

Tactics are optional structural class progress in core contracts, validated with the
`setTactics` command and saved transactionally before publication. Commands contain
validated partial edits merged against the current server settings, so rapid edits
to different controls cannot overwrite each other. Priority arrows send directional
`moveTacticsPriority` operations against the current server order, preserving
multiple moves sent before replication. Core's
`tactics.ts` owns ordered wrapped attack/healing selection. Cast scheduling,
projectile launch, melee aim, talent aim and client presentation reuse those
selectors. The replicated temporary `attackTargetId` supports target retention
and companion assist; it is excluded from saves and reset on class changes.
Companion decisions include their tactics reference so confirmed edits invalidate
cached movement immediately. Automatic talent requests carry an `automatic` flag;
the authoritative cast path checks healing eligibility before spending cooldown.
Party buffs use the same caster-centered selection and cooldown for both cast modes.
Forest and village training use the same selectors and companion tick.

The Fire Elemental applies aura pulses through the shared damage path, with a
per-companion timer independent of its melee cadence. The server checks wrapped
distance after companion movement and credits the owner's Fire Elemental
meter entry. The client draws the shared radius at the interpolated companion
position while it is hunting.

Village and forest share 4800×2560 wrapped geometry. Player movement passes through scenery. Companions share local steering around solid trunks and can walk through village fixtures. Bear can choose an approach around a trunk while keeping its 80-unit combat spacing. Enemy bodies use a wrapped spatial grid for separation. Enemy movement reads registered base speed and the scene difficulty’s `speedMultiplier` (Easy 1, Medium 1.05, Hard 1.15) before applying roots. The public `enemyKindAttribute` and `difficultySpeedMultiplier` configs derive from the same catalog. Bear movement keeps player speed independently of enemy difficulty scaling. Distances, target choice, hit overlap and camera projections must use the same wrapped geometry.

Warrior/Bear melee uses a smoothed forward half-disc and per-swing hit tracking. Projectile movement and class effects share `fireClassAttack`, `advancePlayerShot`, `tickPlayerShots` and `hitEnemy`. Root projectiles retain their identity and hit IDs through three bounces, select the nearest living unhit enemy within 250 wrapped units of each impact, and track that target until impact or its death. All four possible impacts use the shared full-power hit path. Local presentation keeps the same projectile through confirmed turns and uses shared motion with hit detection disabled; it never predicts damage or hit history. Roots refresh one five-second stack and multiply ordinary enemy movement speed by 0.9; bosses receive no roots. Manual casts validate cooldown, life, area epoch, class and training range; increasing request IDs identify processed/rejected casts and the accepted attack. Presentation prediction is described in [movement](movement.md).

The new runtime shares `modelHitbox` in `core/hitboxes.ts` between authoritative combat and debug rendering. A model of size S has radius S/2 and center at (x, y + 15 - 7S/16), matching the sprite rectangle's center. Player and base Bear models use S=48; learned Pack Howl gives Bear S=96 and 1.3× claw range at either rank. Each companion tick derives its replicated size/range from the owner's learned talents; rendering, shadows, debug bodies and authoritative damage overlap use those dimensions. Resetting talents restores the base dimensions on the next tick. Enemies use their archetype size. Projectile overlap adds the projectile radius, and melee tests the model circle against the attack area. Feet remain movement coordinates and are omitted from the debug overlay.

Player base attacks and Bear share a 1000 ms cooldown in the runtime; it derives player and Bear attack timing from gear stats. `companionStats`
inherits the owner's totals with physical damage, base 75-unit range (97.5 with learned Pack Howl) and 1.5× maximum
HP overrides, with a further 1.3× maximum HP while either rank of Pack Howl is learned.
The companion tick adds any maximum HP increase to living Bear's current HP, clamps it
when maximum HP decreases, and resurrects Bear at its current full maximum HP.
Bear uses the shared weapon-hit path for critical hits and 10% bleed,
and enemy hit resolution applies the owner's armor. UI shows the resulting
cooldown without also showing attacks per second.

`characterStats().cooldownRecoveryRate` uses gear speed relative to the
equipped weapon's base attacks per second; talents do not grant character stats.
Both base attacks and talent casts use `recoveryCooldownMs(baseMs, rate)`:
`baseMs / (1 + rate)`, with nonpositive recovery returning `Infinity`. Base attack
cooldown comes from the weapon's base rate; talent casts retain their registered
base interval. Bear inherits the same resulting attack timing. Cooldown sectors
and prediction consume these shared values. The existing 50 ms simulation tick
is unchanged; no PoE-specific 33 ms rounding is applied.

Balance numbers are maintained once in the [combat specification](../specs/combat.md), with executable base-mod content in the core package. Do not fork separate class rules for training, forest or the client.

## Scaling, rewards and temporary state

`hitEnemy` floors positive damage at 1 before capping actual damage for HP and DPS
accounting. The shared incoming-hit path applies the same floor after armor and
talent mitigation and before Rebirth's lethal-hit check, while full absorption
stays at zero and emits no damage event.
Damage text rounds positive totals with a minimum label of 1, so fractional
remaining HP on a finishing hit cannot display zero.

Weapon and talent attack paths pass the item chance for eligible player hits.
Delayed hits use equipment at impact and keep their existing damage snapshots.
`hitEnemy` rolls the equipped item bonus when the attacker is alive and missing
health, before kill rewards. The fixed heal uses the attacker's replicated
maximum HP and records the applied amount in the healing meter. Training and
forest use the same rule.

Count all forest members for party scaling, including dead members, but exclude village members and companions. When membership changes, adjust existing and pending enemies while preserving health percentage. Freeze an XP drop's amount at death; pickup distributes it to living forest players. Kill credit is a separate reward through the shared hit path. Training exits before granting kill rewards or creating drops.

Scene entities, projectiles, drops, damage events, companion state and DPS history are temporary. Scene completion clears hostiles while leaving collectible rewards and fixed return portals. Returning to the village restores HP and existing Bear health and clears pending resurrection.

## Dimension variants

`SceneState.dimension` and transient `Player.dimension` select forest, swamp or
desert while preserving the `Forest` command and `forest` combat-area family.
Missing dimension means forest. Server entry sets player dimension and return
clears it; it is excluded from character progress. Scene projection and Colyseus
headers carry the selected ID through reconnect and late entry.

The bundled `dimensions` mod registers the typed dimension setting, resources,
enemies and bosses after base content. Catalog validation checks dimensions,
positive modifiers and all enemy/boss/resource references. `tickSpawns` selects
only the current dimension's enemies and boss; it applies dimension HP before
party scaling. `moveEnemies` and `tickEnemyCombat` apply runtime modifiers
without mutating base definitions. Optional ground and volley skill definitions
use the existing enemy attack state; ground markers lock at windup, volleys
share a bounded projectile path extracted into `enemy-projectiles.ts`.

`hitEnemy` passes the product of dimension, scene-family and difficulty rarity factors
to the context-bound item roller.
Merchant rolls omit it. Rarity increases stretch only non-Common intervals;
random draw count and base forest outcomes remain compatible.

Gathering derives prefixed node IDs and registered resource drops from the
server-owned player dimension; clients cannot supply item rewards. Geometry,
trunk positions and movement collision remain shared across variants. Client
art dispatch selects generated terrain, intact/depleted scenery, enemy action
frames and inventory/trade icons. Weather uses bounded native Pixi drawing
commands, with particles and fog independently controlled by existing settings.

## Verification

Talent casts receive server-owned world players. Shared healing selection in
`talent-effects.ts` filters party, area and run membership before comparing
remaining HP fractions using wrapped distance. Living injured Bears participate with their own position and HP; membership comes from their owner. Scheduled grove pulses and
healing opportunities reselect from the current tick's players, so departures,
deaths and changed injuries apply before each heal. Immediate heals use the
registered ability range and emit their cast feedback at the recipient.

Drive explicit timestamps rather than sleeping through two-minute runs. Use [scene lifecycle](../../packages/server/src/scene-voting-lifecycle.test.ts), [pause/resume](../../packages/server/src/scene-pause-resume.test.ts), [class attacks](../../packages/server/src/class-ranged-attacks.test.ts), [roots](../../packages/server/src/class-roots.test.ts), [Bear attacks](../../packages/server/src/class-bear-attacks.test.ts), [enemies.test.ts](../../packages/server/src/enemies.test.ts), [training.test.ts](../../packages/server/src/training.test.ts) and [pass-through.test.ts](../../packages/server/src/pass-through.test.ts).

For changed combat, test the same effect in forest and training, wrapped overlap, duplicate hits/casts, dead targets, membership scaling verify visible warnings and lifecycle behavior.

## Resource gathering

Core's `gathering.ts` supplies deterministic resource positions and wrapped
proximity queries for both areas. The authoritative runtime keeps a sparse map
of touched nodes per world, projected through the world header, and expires it
using wall-clock deadlines independently of combat pause. Gather commands include
the current area epoch and node ID, never rewards. Core validates range and builds
a detached inventory before committing the gather and independent tree rolls.
The client renders generated depleted art and tree health from this state.
`timed-activity.ts` supplies a reusable five-second activity clock, ping-pong
indicator and one green target. Successful checks remove two seconds and move
the target away from the indicator. `Player.gathering` is transient replicated
state, not saved progress. The runtime starts it and validates it on every tick,
then invokes the existing atomic reward rule only on completion. Cancellation
discards the attempt. Each target has a server-generated ID, so stale/replayed
checks cannot apply to its replacement. Input timestamps must be within 500 ms
of server receipt and after the current target appeared; range and area are always
checked at receipt. The client anchors a frame clock to the first snapshot of
each gathering attempt, so packet arrival jitter cannot restart either the fill
or indicator. It sends that displayed time, without sending outcomes or rewards.
Resource inventory entries use registered `resource` definitions and stack to
200; insertion plans capacity before mutation and splits overflow into new IDs.
