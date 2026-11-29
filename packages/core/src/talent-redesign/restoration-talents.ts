import type { TalentBranch } from './talent-branch.ts';

export const restorationTalents = {
  name: 'Restoration',
  talents: [
    {
      name: 'Overflow',
      kind: 'extension',
      ranks: [
        '20% надлишку Mending Seed стає бар’єром до 3% Maximum Health на 3 с',
        '35% надлишку, до 5% Maximum Health',
      ],
    },
    {
      name: 'Mending Seed',
      kind: 'ability',
      ranks: ['Лікує одну травмовану ціль на 12% її Maximum Health', '18%'],
    },
    {
      name: 'Vital Canopy',
      kind: 'ability',
      ranks: ['Груповий Maximum Health +10%', '+20%'],
    },
    {
      name: 'Grasping Sanctuary',
      kind: 'extension',
      ranks: [
        'Перший імпульс Healing Grove, який знайшов поранену ціль, дає їй бар’єр 2% Maximum Health на 2 с',
        '3,5%; один бар’єр за зону',
      ],
    },
    {
      name: 'Shared Roots',
      kind: 'extension',
      ranks: [
        'Якщо Mending Seed лікує компаньйона, травмований власник поруч отримує 15% фактичного лікування',
        'Отримує 25%; один раз, без повторних ефектів',
      ],
    },
    {
      name: 'Renewal',
      kind: 'ability',
      ranks: [
        'Одна травмована ціль в межах 700 отримує по 3% її Maximum Health за 3 тики протягом 3 с',
        'По 4% за тик; той самий отримувач, припиняється при його смерті або виході зі сцени',
      ],
    },
    {
      name: 'Healing Grove',
      kind: 'ability',
      ranks: [
        '4 с, раз на секунду одна травмована ціль зцілюється на 4% її Maximum Health',
        '4 с по 6%',
      ],
    },
    {
      name: 'Thorn Shelter',
      kind: 'extension',
      ranks: [
        'Перший прямий удар по цілі під Renewal на 5% слабший',
        'На 9% слабший; один удар на каст',
      ],
    },
    {
      name: 'Budding Life',
      kind: 'extension',
      ranks: [
        'Mending Seed по цілі нижче 25% HP має +10% до суми лікування',
        '+20%; без нового імпульсу',
      ],
    },
    {
      name: 'Steady Growth',
      kind: 'extension',
      ranks: [
        'Перший імпульс Healing Grove може дати +8% до зцілення однієї цілі, якщо вона нижче 25% HP',
        '+14%; бонус не створює нового імпульсу',
      ],
    },
  ],
} as const satisfies TalentBranch;
