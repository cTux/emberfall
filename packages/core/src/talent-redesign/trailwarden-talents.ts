import type { TalentBranch } from './talent-branch.ts';

export const trailwardenTalents = {
  name: 'Trailwarden',
  talents: [
    {
      name: 'Sure Footing',
      kind: 'extension',
      ranks: ['Після отримання шкоди +10% Movement Speed на 0,85 с', '+18% на 0,85 с'],
    },
    {
      name: 'Safe Passage',
      kind: 'ability',
      ranks: [
        'Смуга довжиною 250 на 4 с, живі союзні гравці в ній отримують +10% Movement Speed',
        'Смуга 300 на 4 с, +15%',
      ],
    },
    {
      name: 'Bramble Gate',
      kind: 'ability',
      ranks: [
        'Через смугу вперше проходять до 3 звичайних ворогів і отримують slow 15% на 1,5 с',
        'До 4 ворогів, slow 20% на 1,5 с',
      ],
    },
    {
      name: 'Trail Sense',
      kind: 'extension',
      ranks: [
        'Safe Passage лишається активним на 0,5 с довше',
        'На 1 с довше; максимальна одночасна кількість смуг не зростає',
      ],
    },
    {
      name: 'Tailwind',
      kind: 'extension',
      ranks: ['Після виходу із Safe Passage його ефект лишається 0,75 с', 'Лишається 1,25 с'],
    },
    {
      name: 'Rally Point',
      kind: 'ability',
      ranks: [
        'Позначає точку відходу в межах 300 одиниць на 3 с, видиму групі',
        'Дальність 400 і 4 с; одночасно одна позначка на Druid',
      ],
    },
    {
      name: 'Clear Path',
      kind: 'ability',
      ranks: [
        'Дає +10% Movement Speed на 1,5 с собі й до 2 гравців у радіусі 250',
        '+15% Movement Speed собі й до 3 гравців у радіусі 320',
      ],
    },
    {
      name: 'Gate Markers',
      kind: 'extension',
      ranks: ['Bramble Gate на 10% ширший, кількість цілей і slow незмінні', 'На 20% ширший'],
    },
    {
      name: 'Route Memory',
      kind: 'extension',
      ranks: ['Прискорення Clear Path триває на 20% довше', 'На 35% довше'],
    },
    {
      name: 'Open Trail',
      kind: 'extension',
      ranks: ['Clear Path додає Druid ще +6% Movement Speed', 'Ще +10%; одне спрацювання за каст'],
    },
  ],
} as const satisfies TalentBranch;
