import type { TalentBranch } from './talent-branch.ts';

export const battlefieldCommandTalents = {
  name: 'Battlefield Command',
  talents: [
    {
      name: 'Steady Orders',
      kind: 'extension',
      ranks: ['Після Repulse 10% зменшення наступного прямого удару за 2 с', '15% за 2 с'],
    },
    {
      name: 'Repulse',
      kind: 'ability',
      ranks: [
        'Штовхнути до 3 звичайних ворогів на 45 одиниць; 12 с відновлення до CDR',
        'До 4 ворогів на 65; 12 с',
      ],
    },
    {
      name: 'Power Shout',
      kind: 'ability',
      ranks: ['Груповий Power +1', 'Power +2'],
    },
    {
      name: 'Clear the Line',
      kind: 'extension',
      ranks: [
        'Відсуваючи двох або більше ворогів через Repulse, Warrior отримує +6% Movement Speed на 2 с',
        '+10% на 2 с; лише швидкість добровільного руху',
      ],
    },
    {
      name: 'Hold the Line',
      kind: 'extension',
      ranks: ['Ворог після Repulse на 15% повільніший 1 с', 'На 20% протягом 1 с'],
    },
    {
      name: 'Warning Call',
      kind: 'ability',
      ranks: [
        'Позначає одного звичайного ворога, що готує удар, для групи на 2 с',
        'На 3 с; позначка зникає після удару або смерті',
      ],
    },
    {
      name: 'Rallying Banner',
      kind: 'ability',
      ranks: [
        'Зона 140 одиниць на 4 с: перший прямий ближній удар по кожному союзному гравцю в зоні на 12% слабший',
        'Зона 170 одиниць, перший ближній удар на 18% слабший; один захист на гравця',
      ],
    },
    {
      name: 'Banner Reach',
      kind: 'extension',
      ranks: [
        'Rallying Banner покриває ще 10 одиниць радіуса',
        'Ще 20 одиниць, тривалість без змін',
      ],
    },
    {
      name: 'Covering Counter',
      kind: 'extension',
      ranks: [
        'Після відштовхування ворога наступний базовий slash за 3 с завдає йому +10% шкоди',
        '+20%; одна ціль на каст',
      ],
    },
    {
      name: 'Disciplined Retreat',
      kind: 'extension',
      ranks: [
        'Після спрацювання захисту Rallying Banner гравець отримує +6% Movement Speed на 1 с',
        '+10% на 1 с; один раз на гравця за стяг',
      ],
    },
  ],
} as const satisfies TalentBranch;
