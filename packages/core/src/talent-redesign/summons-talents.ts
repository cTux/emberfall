import type { TalentBranch } from './talent-branch.ts';

export const summonsTalents = {
  name: 'Summons',
  talents: [
    {
      name: 'Elemental Bond',
      kind: 'extension',
      ranks: [
        'Постійний Fire Elemental ближнього бою з власною HP і вогняним ударом',
        '+15% шкоди базового удару Elemental',
      ],
    },
    {
      name: 'Summon Imp',
      kind: 'ability',
      ranks: ['Один дальній Imp на 10 с', 'Один на 20 с; новий каст замінює попереднього'],
    },
    {
      name: 'Scholar’s Insight',
      kind: 'ability',
      ranks: ['Групова XP +25%', 'XP +50%'],
    },
    {
      name: 'Stable Embers',
      kind: 'extension',
      ranks: ['Fire Elemental отримує +8% Maximum Health', '+15% до його власної незбафаної бази'],
    },
    {
      name: 'Ember Aura',
      kind: 'extension',
      ranks: ['Ворог у 90 одиницях від Elemental отримує 20% slow', '30% slow; боси імунні'],
    },
    {
      name: 'Recall Elemental',
      kind: 'ability',
      ranks: [
        'Живий Elemental перериває свою атаку й 2 с повертається до власника з +20% швидкості',
        '+30% швидкості; таймер повернення після смерті не змінюється',
      ],
    },
    {
      name: 'Elemental Flare',
      kind: 'ability',
      ranks: [
        'Команда живому Elemental: AoE на 100% його базового удару до 4 цілей',
        '130% до 5 цілей; без Burn',
      ],
    },
    {
      name: 'Flare Reach',
      kind: 'extension',
      ranks: [
        'Elemental Flare має радіус на 12 одиниць більший',
        'На 22 одиниці; ліміт цілей і правила Burn без змін',
      ],
    },
    {
      name: 'Imp Focus',
      kind: 'extension',
      ranks: [
        'Перший залп кожного Imp +15% шкоди',
        '+25% на першому залпі; без зміни шансу Ignite',
      ],
    },
    {
      name: 'Controlled Conjuring',
      kind: 'extension',
      ranks: [
        'Перший прямий удар по Fire Elemental після призову Imp слабший на 10% протягом 3 с',
        'На 18%; одне спрацювання на призов',
      ],
    },
  ],
} as const satisfies TalentBranch;
