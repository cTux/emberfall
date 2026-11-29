import type { TalentBranch } from './talent-branch.ts';

export const weaponMasteryTalents = {
  name: 'Weapon Mastery',
  talents: [
    {
      name: 'Follow Through',
      kind: 'extension',
      ranks: [
        'Перший вторинний ворог у базовому cleave отримує +10% шкоди',
        '+20% для першого вторинного ворога',
      ],
    },
    {
      name: 'Cleaving Strike',
      kind: 'ability',
      ranks: ['Дуга перед героєм, 125% Power, до 3 цілей', '150% Power, до 4 цілей'],
    },
    {
      name: 'Whirlwind',
      kind: 'ability',
      ranks: ['Два удари по 65% Power навколо героя', 'Два удари по 80% Power'],
    },
    {
      name: 'Advancing Storm',
      kind: 'extension',
      ranks: [
        'Whirlwind завдає на 10% більше шкоди одній цілі перед Warrior на останньому ударі',
        '+18% одній передній цілі; сам Warrior не зміщується',
      ],
    },
    {
      name: 'Second Impact',
      kind: 'extension',
      ranks: [
        'Cleaving Strike додає один відкладений удар 25% Power по основній цілі',
        'Відкладений удар 40% Power',
      ],
    },
    {
      name: 'Earthshatter',
      kind: 'ability',
      ranks: ['Прямий удар по смузі, 110% Power до 3 ворогів', '135% Power до 4 ворогів'],
    },
    {
      name: 'Execution',
      kind: 'ability',
      ranks: ['150% Power, +25% шкоди цілі нижче 25% HP', '175% Power, +40% шкоди нижче 25% HP'],
    },
    {
      name: 'Fault Lines',
      kind: 'extension',
      ranks: [
        'Перший ворог після основної цілі в Earthshatter отримує +10% шкоди',
        '+20% першій вторинній цілі',
      ],
    },
    {
      name: 'Battle Rhythm',
      kind: 'extension',
      ranks: [
        'Після двох базових slash наступний Cleaving Strike або Whirlwind дає +10% шкоди',
        'Після двох slash +20%; один заряд на каст',
      ],
    },
    {
      name: 'Killing Momentum',
      kind: 'extension',
      ranks: [
        'Вбивство Execution дає наступному базовому slash +10% шкоди протягом 4 с',
        '+18%; один заряд',
      ],
    },
  ],
} as const satisfies TalentBranch;
