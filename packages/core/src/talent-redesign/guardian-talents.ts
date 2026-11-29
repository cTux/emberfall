import type { TalentBranch } from './talent-branch.ts';

export const guardianTalents = {
  name: 'Guardian',
  talents: [
    {
      name: 'Reactive Guard',
      kind: 'extension',
      ranks: ['Перший прямий удар після 8 с без спрацювання на 10% слабший', 'На 16% слабший'],
    },
    {
      name: 'Shield Bash',
      kind: 'ability',
      ranks: ['Ближній удар одній цілі; 0,5 с stun для звичайної', '0,75 с stun'],
    },
    {
      name: 'Challenge',
      kind: 'ability',
      ranks: [
        'Taunt до 3 звичайних ворогів на 2 с; бар’єр 8% Maximum Health',
        'До 4 ворогів на 3 с; бар’єр 12%',
      ],
    },
    {
      name: 'Shield Fragments',
      kind: 'extension',
      ranks: [
        'Shield Bash дає собі бар’єр 3% Maximum Health на 2 с, коли влучає',
        'Бар’єр 5% на 2 с',
      ],
    },
    {
      name: 'Reprisal',
      kind: 'extension',
      ranks: [
        'Перший slash після повністю поглинутого удару лікує 3% Maximum Health',
        'Лікує 5%; один раз на бар’єр',
      ],
    },
    {
      name: 'Brace',
      kind: 'ability',
      ranks: [
        'Наступний прямий удар за 2 с слабший на 18%; діє сильніший ефект із Shield Wall',
        'На 25%; тривалість і правило перекриття ті самі',
      ],
    },
    {
      name: 'Shield Wall',
      kind: 'ability',
      ranks: ['Особисте зменшення шкоди на 20% протягом 3 с', '30% протягом 3 с'],
    },
    {
      name: 'Lasting Guard',
      kind: 'extension',
      ranks: ['Особистий бар’єр від Challenge триває на 0,5 с довше', 'На 1 с довше'],
    },
    {
      name: 'Unbroken',
      kind: 'extension',
      ranks: [
        'Якщо Shield Wall зменшив прямий удар, після спливання бар’єр 5% Maximum Health на 3 с',
        'Бар’єр 8% на 3 с',
      ],
    },
    {
      name: 'Iron Recovery',
      kind: 'extension',
      ranks: [
        'Якщо Shield Wall зменшив пряму шкоду, перший отриманий ефект лікування за 3 с посилюється на 8%',
        'На 14%; один ефект за каст',
      ],
    },
  ],
} as const satisfies TalentBranch;
