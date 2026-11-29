import type { TalentBranch } from './talent-branch.ts';

export const bloodlettingTalents = {
  name: 'Bloodletting',
  talents: [
    {
      name: 'Open Wounds',
      kind: 'extension',
      ranks: ['+20 в. п. до шансу Bleed базовою зброєю', '+35 в. п.'],
    },
    {
      name: 'Rending Slash',
      kind: 'ability',
      ranks: ['Удар 75% Power, 2 стеки Bleed на головну ціль', '95% Power, 3 стеки'],
    },
    {
      name: 'Crimson Cyclone',
      kind: 'ability',
      ranks: ['Один круговий удар, по 1 стеку до 4 цілей', 'По 2 стеки до 4 цілей'],
    },
    {
      name: 'Trailing Blood',
      kind: 'extension',
      ranks: [
        'Якщо головна ціль уже має власний Bleed, Crimson Cyclone поновлює його щонайменше до 3 с',
        'Поновлює щонайменше до 4 с',
      ],
    },
    {
      name: 'Serrated Edge',
      kind: 'extension',
      ranks: [
        'Cleaving Strike додає 1 стек до основної цілі',
        'Додає 1 стек також до першої вторинної',
      ],
    },
    {
      name: 'Blood Offering',
      kind: 'ability',
      ranks: [
        'Позначає одну ціль з власним Bleed на 3 с; її наступний тик Bleed завдає +20% шкоди',
        '+30% до наступних двох тиків за 3 с; повтор замінює ефект',
      ],
    },
    {
      name: 'Rupture',
      kind: 'ability',
      ranks: ['Спожити до 2 власних стеків, по 30% Power за стек', 'До 3 стеків, по 35% Power'],
    },
    {
      name: 'Contagious Wounds',
      kind: 'extension',
      ranks: [
        'Якщо ціль помирає від Rupture, одна сусідня ціль у 90 одиницях отримує 1 стек Bleed',
        'По 1 стеку до двох сусідніх ворогів; без ланцюга від смертей',
      ],
    },
    {
      name: 'Bloodletting Mastery',
      kind: 'extension',
      ranks: [
        'Власна межа Bleed 10 за інтегрованої залежності',
        'Межа 15 за інтегрованої залежності',
      ],
      requiresDebuffCap: true,
    },
    {
      name: 'Deep Cuts',
      kind: 'extension',
      ranks: [
        'Перший тик після накладання 5-го власного стека Bleed завдає +15% шкоди, раз на 6 с на ціль',
        '+25%; той самий поріг за будь-якої межі 5/10/15',
      ],
    },
  ],
} as const satisfies TalentBranch;
