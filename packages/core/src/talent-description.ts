import type { TalentNode } from './talent-node.ts';

export function talentDescription(node: Readonly<TalentNode>) {
  const [first, second] = node.ranks;
  const manual = node.manualOnly ? ' Manual cast only.' : '';
  const healing =
    node.name === 'Mending Seed'
      ? ' Defensive Tactics selects an injured ally or an eligible companion within 700 units.'
      : '';

  return `Rank 1 — ${first}. Rank 2 — ${second}.${manual}${healing}`;
}
