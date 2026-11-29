import type { TalentBranch } from './talent-branch.ts';

export const venomTalents = {
  name: 'Venom',
  talents: [
    {
      name: 'Toxic Tips',
      kind: 'extension',
      ranks: ['Базова стріла отримує +12 в. п. шансу Poison', '+20 в. п.'],
    },
    {
      name: 'Venom Volley',
      kind: 'ability',
      ranks: ['Одна стріла, 2 стеки головній цілі', '3 стеки'],
    },
    {
      name: 'Poison Flask',
      kind: 'ability',
      ranks: [
        'Зона 100 одиниць, 2 с, по 1 стеку за секунду до 4 цілей',
        'Зона 130, 3 с, ті самі стеки за імпульс',
      ],
    },
    {
      name: 'Leaking Quiver',
      kind: 'extension',
      ranks: [
        'Venom Volley поновлює власний Poison на першій цілі щонайменше до 3 с',
        'Щонайменше до 4 с',
      ],
    },
    {
      name: 'Toxic Ground',
      kind: 'extension',
      ranks: [
        'Останній імпульс Flask поновлює Poison у зоні на 3 с, якщо лишалося менше',
        'Поновлює до 4 с',
      ],
    },
    {
      name: 'Serpent Nest',
      kind: 'ability',
      ranks: [
        'Короткий розлив на 2 с у радіусі 75: додає 1 стек Poison до трьох уже отруєних ворогів один раз',
        'Додає 2 стеки до трьох цілей; єдиний імпульс',
      ],
    },
    {
      name: 'Catalyst',
      kind: 'ability',
      ranks: ['Спожити до 2 власних стеків, по 35% Power', 'До 3 стеків, по 40% Power'],
    },
    {
      name: 'Plague Carrier',
      kind: 'extension',
      ranks: [
        'Від смерті цілі від власного Poison один сусід у межах 75 отримує 1 стек',
        'До двох сусідів; перенесені стеки не запускають повторного поширення',
      ],
    },
    {
      name: 'Concentrated Venom',
      kind: 'extension',
      ranks: [
        'Власна межа Poison 10 за інтегрованої залежності',
        'Межа 15 за інтегрованої залежності',
      ],
      requiresDebuffCap: true,
    },
    {
      name: 'Virulent Reaction',
      kind: 'extension',
      ranks: [
        'Catalyst із 3 наявних стеків або більше завдає +8% прямої шкоди',
        '+14%; не збільшує кількість спожитих стеків',
      ],
    },
  ],
} as const satisfies TalentBranch;
