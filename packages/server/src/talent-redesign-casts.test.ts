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

test('the authority applies Power Shout to a party ally and prevents automatic recasts', () => {
  const scene = arena();
  const warrior = { ...hero('warrior'), partyId: 'together' };
  const ranger = { ...hero('ranger'), id: 'ranger', partyId: warrior.partyId };
  const shout = TALENT_TREE.find((node) => {
    return node.name === 'Power Shout';
  })!;
  learnTalent(warrior, shout.id);
  learnTalent(warrior, shout.id);
  equipTalent(warrior, 0, shout.id);
  const players = [warrior, ranger];
  const command = { slot: 0, classId: 'warrior', epoch: scene.id, aimX: 1050, aimY: 1000 };
  const before = game.rules.characterStats(ranger, timestamp).power;
  assert.equal(
    castTalentAbility(scene, warrior, { ...command, automatic: true }, timestamp, game, players),
    false,
  );
  assert.equal(castTalentAbility(scene, warrior, command, timestamp, game, players), true);
  assert.equal(game.rules.characterStats(ranger, timestamp).power, before + 2);
  assert.equal(partyTalentBuffs.value(warrior, 'power', timestamp), 2);
  assert.equal(game.rules.characterStats(ranger, timestamp + 15000).power, before);
});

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
