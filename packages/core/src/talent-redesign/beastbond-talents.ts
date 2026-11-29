import type { TalentBranch } from './talent-branch.ts';

export const beastbondTalents = {
  name: 'Beastbond',
  talents: [
    {
      name: 'Predatory Bond',
      kind: 'extension',
      ranks: ['+15% шкоди базових атак Bear', '+25%'],
    },
    {
      name: 'Pounce',
      kind: 'ability',
      ranks: [
        'Bear робить charge до досяжної цілі, 150% від його базової шкоди',
        '210%; позиція обмежена колізією',
      ],
    },
    {
      name: 'Pack Howl',
      kind: 'ability',
      ranks: [
        'Bear taunt до 3 звичайних цілей на 2 с; бар’єр 8% його Maximum Health',
        'До 4 цілей на 3 с; бар’єр 12%',
      ],
    },
    {
      name: 'Hunting Ground',
      kind: 'extension',
      ranks: [
        'Перший звичайний удар Bear по ворогу під його taunt отримує +10% шкоди',
        '+18%; одна така атака на Pack Howl',
      ],
    },
    {
      name: 'Raking Claws',
      kind: 'extension',
      ranks: ['Pounce додає 1 стек Bleed', 'Додає 2'],
    },
    {
      name: 'Maul Command',
      kind: 'ability',
      ranks: [
        'Bear б’є одну доступну ціль на 130% базової шкоди й накладає 1 стек Bleed',
        '160% й 2 стеки; без переміщення Bear',
      ],
    },
    {
      name: 'Savage Rush',
      kind: 'ability',
      ranks: [
        'Ближня дуга Bear по 120% його базової шкоди до 3 цілей і 1 стек Bleed',
        '160% до 4 цілей, по 2 стеки',
      ],
    },
    {
      name: 'Shared Prey',
      kind: 'extension',
      ranks: [
        'Після Maul Command по цілі з власним Bleed наступний базовий удар Bear у неї за 3 с сильніший на 8%',
        'На 15%; один заряд',
      ],
    },
    {
      name: 'Savage Wounds',
      kind: 'extension',
      ranks: [
        'Власна межа Bleed 10 за інтегрованої залежності',
        'Межа 15 за інтегрованої залежності',
      ],
      requiresDebuffCap: true,
    },
    {
      name: 'Pack Instinct',
      kind: 'extension',
      ranks: [
        'За першого прямого удару по Bear під taunt Pack Howl він отримує 5% зменшення шкоди',
        '10% на перший удар; лікування не запускається',
      ],
    },
  ],
} as const satisfies TalentBranch;
