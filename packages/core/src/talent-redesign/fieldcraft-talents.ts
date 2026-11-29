import type { TalentBranch } from './talent-branch.ts';

export const fieldcraftTalents = {
  name: 'Fieldcraft',
  talents: [
    {
      name: 'Evasive Instinct',
      kind: 'extension',
      ranks: ['Перший ворожий снаряд раз на 10 с завдає на 12% менше шкоди', 'На 20% менше'],
    },
    {
      name: 'Repelling Shot',
      kind: 'ability',
      ranks: ['Одна ціль, slow 20% на 2 с', 'Slow 30% на 2 с'],
    },
    {
      name: 'Precision Call',
      kind: 'ability',
      ranks: ['Груповий Critical Chance +2,5 в. п.', '+5 в. п.'],
    },
    {
      name: 'Wind Reading',
      kind: 'extension',
      ranks: [
        'Repelling Shot по ворогу, який готує дальню атаку, дає йому slow на 0,5 с довше',
        'На 1 с довше; підготовка атаки триває',
      ],
    },
    {
      name: 'Countershot',
      kind: 'extension',
      ranks: [
        'Після Evasive Instinct наступна базова стріла за 3 с +10% шкоди',
        '+18%; один заряд',
      ],
    },
    {
      name: 'Covering Fire',
      kind: 'ability',
      ranks: [
        'Прицільне влучання на 80% Power, на 3 с наступний прямий постріл цієї цілі завдає гравцям на 12% менше шкоди',
        '95% Power і на 18% менше шкоди; один постріл цілі, боси імунні',
      ],
    },
    {
      name: 'Wind Screen',
      kind: 'ability',
      ranks: [
        'Зона 160 одиниць, 4 с, на 15% менша шкода від снарядів для гравців',
        'Зона 180, зниження 22%',
      ],
    },
    {
      name: 'Screen Drill',
      kind: 'extension',
      ranks: ['Wind Screen триває на 0,5 с довше', 'На 1 с довше, величина захисту та сама'],
    },
    {
      name: 'Shared Cover',
      kind: 'extension',
      ranks: [
        'На 2 с після виходу із Wind Screen лишається 5% захисту від снарядів',
        'Лишається 8%; покриття повторно не додається',
      ],
    },
    {
      name: 'Quick Signals',
      kind: 'extension',
      ranks: [
        'Перший критичний удар Ranger під Precision Call дає +6% Movement Speed самому Ranger на 2 с',
        '+10% на 2 с; одна активація за вікно бафа',
      ],
    },
  ],
} as const satisfies TalentBranch;
