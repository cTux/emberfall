import type { TalentBranch } from './talent-branch.ts';

export const elementalTalents = {
  name: 'Elemental',
  talents: [
    {
      name: 'Living Thorns',
      kind: 'extension',
      ranks: [
        'Перший прямий удар Druid по цілі з власним Roots +10% шкоди, раз на 3 с на ціль',
        '+16%',
      ],
    },
    {
      name: 'Thorn Spear',
      kind: 'ability',
      ranks: ['Основна ціль 130% Power', '160% Power'],
    },
    {
      name: 'Moonfall',
      kind: 'ability',
      ranks: ['Зона 120, удар 120% Power до 4 цілей', 'Зона 150, 140% Power до 5'],
    },
    {
      name: 'Overgrowth',
      kind: 'extension',
      ranks: [
        'Перше влучання Moonfall по цілі з власним Roots завдає їй +8% шкоди',
        '+14% першій такій цілі за каст',
      ],
    },
    {
      name: 'Forked Growth',
      kind: 'extension',
      ranks: [
        'Thorn Spear б’є ще одну ближню до основної ціль на 35% первинної шкоди',
        '50%; одна вторинна ціль',
      ],
    },
    {
      name: 'Vine Chain',
      kind: 'ability',
      ranks: [
        'Пряме влучання 100% Power і один відскок 45% Power у межах 90 одиниць',
        '120% і 60%; один відскок, без рекурсії',
      ],
    },
    {
      name: 'Wild Tempest',
      kind: 'ability',
      ranks: ['3 зональні імпульси по 55% Power', '3 по 70% Power'],
    },
    {
      name: 'Natural Cycle',
      kind: 'extension',
      ranks: [
        'Після Vine Chain наступний Thorn Spear протягом 4 с завдає +8% головній цілі',
        '+14%; один заряд',
      ],
    },
    {
      name: 'Lunar Bloom',
      kind: 'extension',
      ranks: ['Moonfall дає +15% шкоди першому імпульсу Wild Tempest за 4 с', '+25%; один заряд'],
    },
    {
      name: 'Lunar Focus',
      kind: 'extension',
      ranks: [
        'Якщо перший імпульс Wild Tempest влучив тільки в одну ціль, він на 10% сильніший',
        'На 18%; другий і третій імпульси без змін',
      ],
    },
  ],
} as const satisfies TalentBranch;
