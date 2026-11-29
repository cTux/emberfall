import type { TalentBranch } from './talent-branch.ts';

export const fireTalents = {
  name: 'Fire',
  talents: [
    {
      name: 'Kindling',
      kind: 'extension',
      ranks: ['Базовий fireball +10 в. п. до Ignite', '+18 в. п.'],
    },
    {
      name: 'Flame Burst',
      kind: 'ability',
      ranks: ['75% Power, 2 стеки Burn по головній цілі', '90% Power, 3 стеки'],
    },
    {
      name: 'Firestorm',
      kind: 'ability',
      ranks: [
        'Зона 120 одиниць на 3 с, 1 стек Burn раз за секунду до 4 цілей',
        'Зона 150, до 5 цілей',
      ],
    },
    {
      name: 'Twin Embers',
      kind: 'extension',
      ranks: [
        'Flame Burst дає 1 стек Burn одній вторинній цілі в межах 75 одиниць',
        'Дає 2 стеки одній вторинній цілі; без додаткових снарядів',
      ],
    },
    {
      name: 'Molten Ground',
      kind: 'extension',
      ranks: [
        'Останній імпульс Firestorm поновлює власний Burn у зоні до 3 с, якщо лишалося менше',
        'Поновлює до 4 с',
      ],
    },
    {
      name: 'Meteor',
      kind: 'ability',
      ranks: [
        'Через 0,75 с до 3 цілей у радіусі 100 отримують 1 стек Burn',
        'До 4 цілей отримують 2 стеки; удар не запускає Arcane-вибух',
      ],
    },
    {
      name: 'Combustion',
      kind: 'ability',
      ranks: [
        'Наступні 2 тики власного Burn на одній цілі на 25% сильніші',
        'Наступні 3 тики на 35% сильніші',
      ],
    },
    {
      name: 'Ashes to Ashes',
      kind: 'extension',
      ranks: [
        'Після смерті від власного Burn найближча ціль у 75 одиницях отримує 1 стек',
        '2 стеки; Burn із цього поширення не запускає нове поширення',
      ],
    },
    {
      name: 'Stoked Flames',
      kind: 'extension',
      ranks: [
        'Власна межа Burn 10 за інтегрованої залежності',
        'Межа 15 за інтегрованої залежності',
      ],
      requiresDebuffCap: true,
    },
    {
      name: 'Steady Flame',
      kind: 'extension',
      ranks: [
        'Перший посилений тик Combustion отримує ще +8 в. п. шкоди',
        'Ще +14 в. п.; число тиків без змін',
      ],
    },
  ],
} as const satisfies TalentBranch;
