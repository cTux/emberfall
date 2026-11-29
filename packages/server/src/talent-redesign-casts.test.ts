import assert from 'node:assert/strict';
import test from 'node:test';
import {
  TALENT_TREE,
  castTalentAbility,
  equipTalent,
  game,
  learnTalent,
  talentAbility,
} from '@emberfall/core';
import { tickCompanion } from '../../core/src/simulation/companion.ts';
import { tickTalentEffects } from '../../core/src/talents/tick-talent-effects.ts';
import { partyTalentBuffs } from '../../core/src/talent-redesign/party-talent-buffs.ts';
import { partyTalentBuffNames } from '../../core/src/talent-redesign/party-talent-buff-names.ts';
import { hero, arena } from './talents.fixture.ts';

const timestamp = 1000;

test('all 62 active slots learn and execute through the authoritative combat command at both ranks', () => {
  const active = TALENT_TREE.filter((node) => {
    return node.kind === 'ability';
  });
  assert.equal(active.length, 62);

  for (const node of active) {
    for (const rank of [1, 2]) {
      const caster = hero(node.classId);
      const scene = arena();
      const bond = TALENT_TREE.find((candidate) => {
        return (
          candidate.classId === node.classId &&
          (candidate.name === 'Boar Bond' || candidate.name === 'Elemental Bond')
        );
      });

      if (bond) {
        learnTalent(caster, bond.id);
      }

      for (let invested = 0; invested < rank; invested++) {
        learnTalent(caster, node.id);
      }

      tickCompanion(caster, scene, timestamp, 0);
      equipTalent(caster, 0, node.id);
      const command = {
        slot: 0,
        classId: node.classId,
        epoch: scene.id,
        aimX: 1050,
        aimY: 1000,
      };
      assert.equal(
        castTalentAbility(scene, caster, command, timestamp),
        true,
        `${node.name} rank ${rank}`,
      );
      const ability = talentAbility(caster, node.slot!);
      assert.ok(ability && (caster.talentCooldowns?.[ability.id] ?? 0) > timestamp, node.name);
      assert.equal(castTalentAbility(scene, caster, command, timestamp + 1), false, node.name);
    }
  }
});

for (const [name, kind] of partyTalentBuffNames) {
  test(`${name} auto-casts without a weapon or enemy and shares its manual cooldown`, () => {
    const scene = { ...arena(), enemies: [] };
    const node = TALENT_TREE.find((candidate) => {
      return candidate.name === name;
    })!;
    const caster = { ...hero(node.classId), partyId: 'together', equipment: {} };
    const ally = { ...hero('ranger'), id: 'ranger', partyId: caster.partyId };
    learnTalent(caster, node.id);
    learnTalent(caster, node.id);
    equipTalent(caster, 0, node.id);
    const players = [caster, ally];
    const command = { slot: 0, classId: node.classId, epoch: scene.id, aimX: 1050, aimY: 1000 };
    const automatic = { ...command, automatic: true };

    assert.equal(castTalentAbility(scene, caster, automatic, timestamp, game, players), true);
    assert.ok(partyTalentBuffs.value(caster, kind, timestamp) > 0);
    assert.equal(
      partyTalentBuffs.value(ally, kind, timestamp),
      partyTalentBuffs.value(caster, kind, timestamp),
    );
    const readyAt = caster.talentCooldowns![talentAbility(caster, node.slot!)!.id];
    assert.equal(castTalentAbility(scene, caster, command, readyAt - 1, game, players), false);
    assert.equal(castTalentAbility(scene, caster, automatic, readyAt, game, players), true);
  });
}

test('the authority moves enemies through scheduled Black Hole pulses', () => {
  const scene = arena();
  const caster = { ...hero('mage'), autoTarget: false };
  const blackHole = TALENT_TREE.find((node) => {
    return node.name === 'Arcane Black Hole';
  })!;
  learnTalent(caster, blackHole.id);
  equipTalent(caster, 0, blackHole.id);
  const command = { slot: 0, classId: 'mage', epoch: scene.id, aimX: 1000, aimY: 1000 };
  const before = scene.enemies[0].x;
  assert.equal(castTalentAbility(scene, caster, command, timestamp), true);
  tickTalentEffects(scene, [caster], timestamp + 250);
  assert.ok(scene.enemies[0].x < before);
  assert.equal(scene.enemies[0].hitpoints, 1000);
});
