import type { TalentBranch } from './talent-branch.ts';

export const boarHandlerTalents = {
  name: 'Boar Handler',
  talents: [
    {
      name: 'Boar Bond',
      kind: 'extension',
      ranks: [
        'Відкриває постійного кабана; тестова шкода за удар ≈70% базового Bear за рівного спорядження',
        'Шкода базової атаки кабана +12% до його рангу 1',
      ],
    },
    {
      name: 'Tusk Bash',
      kind: 'ability',
      ranks: ['Кабан б’є доступну ближню ціль; stun 0,6 с звичайній цілі', 'Stun 0,9 с; одна ціль'],
    },
    {
      name: 'Bristled Hide',
      kind: 'extension',
      ranks: ['+10% Maximum Health кабана', '+20%'],
    },
    {
      name: 'Keen Scent',
      kind: 'extension',
      ranks: [
        'Кабан переслідує ціль із власним Poison на 5% швидше у межах чинної зони полювання',
        '+10% швидкості переслідування; зона не збільшується',
      ],
    },
    {
      name: 'Stout Frame',
      kind: 'extension',
      ranks: ['Розмір спрайта +10%', '+20%; без автоматичної зміни дальності або колізії'],
    },
    {
      name: 'Recall Boar',
      kind: 'ability',
      ranks: [
        'Кабан перериває власну атаку й 2 с повертається до власника з +20% швидкості руху',
        '+30% швидкості й бар’єр 5% власного Maximum Health на 2 с; не воскресає',
      ],
    },
    {
      name: 'Tusk Sweep',
      kind: 'ability',
      ranks: ['Дуга кабана, 100% його базового удару до 2 ворогів', '115% до 3 ворогів, без stun'],
    },
    {
      name: 'Guarded Approach',
      kind: 'extension',
      ranks: [
        'Перший прямий удар по кабану під час повернення слабший на 10%',
        'На 18% слабший; один раз за команду',
      ],
    },
    {
      name: 'Closing Tusk',
      kind: 'extension',
      ranks: [
        'Перший базовий удар кабана після Tusk Bash +15% шкоди',
        '+25%; один заряд на команду',
      ],
    },
    {
      name: 'Tusk Discipline',
      kind: 'extension',
      ranks: [
        'Tusk Sweep по цілі, яку кабан успішно оглушив за останні 4 с, має +12% шкоди',
        '+20% цій цілі; контроль не подовжується',
      ],
    },
  ],
} as const satisfies TalentBranch;
