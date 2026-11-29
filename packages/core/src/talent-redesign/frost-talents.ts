import type { TalentBranch } from './talent-branch.ts';

export const frostTalents = {
  name: 'Frost',
  talents: [
    {
      name: 'Ice Shards',
      kind: 'extension',
      ranks: ['Ice Lance додає 1 додатковий Chill', 'Додає 2'],
    },
    {
      name: 'Frost Nova',
      kind: 'ability',
      ranks: [
        'До 5 цілей у радіусі 125, 3 Chill і 15% slow на 2 с',
        'Радіус 150, 4 Chill і 20% slow на 2 с',
      ],
    },
    {
      name: 'Ice Lance',
      kind: 'ability',
      ranks: ['145% Power одній цілі та 2 Chill', '175% Power та 3 Chill'],
    },
    {
      name: 'Cold Reversal',
      kind: 'extension',
      ranks: [
        'Після Frost Nova наступний прямий удар звичайного ворога, сповільненого цією Nova, слабший на 8% протягом 2 с',
        'На 12%; один захисний ефект на каст',
      ],
    },
    {
      name: 'Frozen Perimeter',
      kind: 'extension',
      ranks: [
        'Frost Nova дає цілі ще 1 Chill, якщо вона лишилась у зоні 1 с',
        'Дає ще 2 Chill; один раз на ціль і каст',
      ],
    },
    {
      name: 'Glacial Wall',
      kind: 'ability',
      ranks: [
        'Лінія Frost на 3 с, перші 3 звичайні вороги, що її перетнуть, отримують slow 20% на 1,5 с',
        'До 4 ворогів, slow 25%; без Chill, стіна не блокує рух',
      ],
    },
    {
      name: 'Deep Freeze',
      kind: 'extension',
      ranks: ['10 власних Chill споживаються для freeze на 1 с', 'Freeze на 2 с'],
    },
    {
      name: 'Frostbite',
      kind: 'extension',
      ranks: [
        'Ice Lance додає 1 Chill, якщо ціль стояла в зоні Frost Nova в момент влучання',
        'Додає 2; один раз на влучання',
      ],
    },
    {
      name: 'Shattering Ice',
      kind: 'extension',
      ranks: [
        'Ice Lance +15% по цілі із 6+ власних Chill або власним freeze',
        '+25%; бонус оцінюється до додавання стеків',
      ],
    },
    {
      name: 'Fracture Point',
      kind: 'extension',
      ranks: [
        'Перший Ice Lance по еліті або босу з 10 власними Chill отримує +10% шкоди, раз на 8 с на ціль',
        '+18%; не знімає імунітет до freeze',
      ],
    },
  ],
} as const satisfies TalentBranch;
