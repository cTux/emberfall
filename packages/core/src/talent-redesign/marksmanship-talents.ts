import type { TalentBranch } from './talent-branch.ts';

export const marksmanshipTalents = {
  name: 'Marksmanship',
  talents: [
    {
      name: 'Steady Rhythm',
      kind: 'extension',
      ranks: [
        'Після двох базових влучань наступна базова стріла +10% шкоди',
        '+15%; один заряд на постріл',
      ],
    },
    {
      name: 'Piercing Volley',
      kind: 'ability',
      ranks: [
        'Одна стріла: 120% Power першій цілі, 80% наступній',
        '140% першій, 90% наступним двом',
      ],
    },
    {
      name: 'Rain of Arrows',
      kind: 'ability',
      ranks: ['Зона на 2 с, два удари по 50% Power', 'Два удари по 65% Power'],
    },
    {
      name: 'Crossfire',
      kind: 'extension',
      ranks: [
        'Перша пробита ціль Piercing Volley отримує +8% від шкоди, яку отримала б після пробиття',
        '+14%; кількість снарядів і пробиттів не змінюється',
      ],
    },
    {
      name: 'Marked Quarry',
      kind: 'extension',
      ranks: [
        'Piercing Volley позначає першу ціль на 4 с, наступний Heartseeker +10%',
        'Heartseeker +20%',
      ],
    },
    {
      name: 'Ricochet Shot',
      kind: 'ability',
      ranks: [
        'Одна стріла влучає на 105% Power і відскакує один раз на 55% Power у межах 110 одиниць',
        '125% і 70%; один відскок, без самоповтору',
      ],
    },
    {
      name: 'Heartseeker',
      kind: 'ability',
      ranks: ['Одна ціль, 165% Power', '200% Power'],
    },
    {
      name: 'Clear Skies',
      kind: 'extension',
      ranks: [
        'Перший імпульс Rain of Arrows +10% шкоди, якщо гравець стояв у момент касту',
        '+18% лише першому імпульсу',
      ],
    },
    {
      name: 'Clean Finish',
      kind: 'extension',
      ranks: [
        'Після вбивства Heartseeker наступний Piercing Volley за 5 с +10% шкоди',
        '+18%; один заряд',
      ],
    },
    {
      name: 'Perfect Sequence',
      kind: 'extension',
      ranks: [
        'Два різні прямі активні таланти за 5 с дають Heartseeker +8% шкоди',
        '+14%; один заряд і одна витрата',
      ],
    },
  ],
} as const satisfies TalentBranch;
