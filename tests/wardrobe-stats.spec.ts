import {
  characterStats,
  forestDistance,
  ItemStat,
  Rarity,
  WARDROBE,
} from '../packages/core/src/index.ts';
import { partyTalentBuffs } from '../packages/core/src/talent-redesign/party-talent-buffs.ts';
import { instance } from '../packages/server/src/instance.fixture.ts';
import { expect, test } from './fixtures.ts';

test('Wardrobe shows each class’s equipped gear and the selected class’s active talent buffs', async ({
  page,
  game,
}) => {
  await page.goto('/');
  await page.getByLabel('Your adventurer name').fill('Wardrobe tester');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  await expect(page.getByRole('button', { name: 'Inventory' })).toBeVisible();
  const world = [...game.runtime.worlds.values()].find((candidate) => {
    return candidate.players.size;
  })!;
  const player = [...world.players.values()][0];
  const ranger = player.classes!.ranger;
  const sword = instance('warrior-sword', ItemStat.Power, Rarity.Uncommon);
  const bow = { ...instance('ranger-bow', ItemStat.Power, Rarity.Uncommon), stars: 5 };
  const helmet = instance('loot-helmet', ItemStat.MaximumHealth, Rarity.Uncommon);

  player.equipmentItems = { weapon: sword };
  ranger.equipment = { weapon: bow.itemId, helmet: helmet.itemId };
  ranger.equipmentItems = { weapon: bow, helmet };
  // Leave the inactive class's stored maximum at its starter value.
  const rangerStats = characterStats({ ...ranger, classId: 'ranger' });
  const warriorStats = characterStats(player);
  player.x = WARDROBE.x;
  player.y = WARDROBE.y - 15;
  const wardrobe = page.getByRole('dialog', { name: 'Wardrobe' });
  await expect(page.locator('canvas[aria-label]')).toHaveAttribute(
    'data-interaction-prompt',
    'Wardrobe',
  );
  await page.keyboard.press('e');
  const warriorCard = wardrobe.getByRole('article', { name: 'Warrior' });
  const rangerCard = wardrobe.getByRole('article', { name: 'Ranger' });
  await expect(warriorCard.locator('dl')).toContainText(`Power${Math.round(warriorStats.power)}`);
  await expect(rangerCard.locator('dl')).toContainText(
    `HP${Math.round(rangerStats.maxHitpoints)}Power${Math.round(rangerStats.power)}`,
  );

  const now = Date.now();
  partyTalentBuffs.cast(player, [], world.training!, 'power', 2, now, forestDistance);
  partyTalentBuffs.cast(player, [], world.training!, 'maximumHealth', 2, now, forestDistance);
  const buffedPower = characterStats(player, now).power;
  await expect(warriorCard.locator('dl')).toContainText(
    `HP${Math.round(player.maxHitpoints)}Power${Math.round(buffedPower)}`,
  );
  await expect(rangerCard.locator('dl')).toContainText(
    `HP${Math.round(rangerStats.maxHitpoints)}Power${Math.round(rangerStats.power)}`,
  );
  await wardrobe.screenshot({ path: 'test-results/wardrobe-gear-and-talents.png' });

  await rangerCard.getByRole('button', { name: 'Ranger select' }).click();
  await expect(rangerCard.getByRole('button', { name: 'Ranger selected' })).toBeVisible();
  await expect(warriorCard.locator('dl')).toContainText(
    `HP${Math.round(warriorStats.maxHitpoints)}Power${Math.round(warriorStats.power)}`,
  );
  await expect(rangerCard.locator('dl')).toContainText(
    `HP${Math.round(rangerStats.maxHitpoints)}Power${Math.round(rangerStats.power)}`,
  );
});
