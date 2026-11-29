import type { TalentNode } from './talent-node.ts';

export function talentDescription(node: Readonly<TalentNode>) {
  const [first, second] = node.ranks;
  const pending = node.requiresDebuffCap ? ' Окрема залежність 5/10/15 ще не інтегрована.' : '';

  const manual = node.manualOnly ? ' Тільки ручний каст.' : '';
  const healing =
    node.name === 'Mending Seed'
      ? ' Defensive Tactics вибирає травмованого союзника або придатного компаньйона в радіусі 700.'
      : '';

  return `Ранг 1 — ${first}. Ранг 2 — ${second}.${pending}${manual}${healing}`;
}
