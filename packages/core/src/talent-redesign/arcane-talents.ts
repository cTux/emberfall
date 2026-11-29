import type { TalentBranch } from './talent-branch.ts';

export const arcaneTalents = {
  name: 'Arcane',
  talents: [
    {
      name: 'Resonance',
      kind: 'extension',
      ranks: ['Прямий Arcane AoE завдає +8% першій вторинній цілі', '+14%'],
    },
    {
      name: 'Prismatic Orb',
      kind: 'ability',
      ranks: ['Миттєвий AoE 100% Power у радіусі 100', '120% Power у радіусі 125'],
    },
    {
      name: 'Arcane Black Hole',
      kind: 'ability',
      ranks: [
        'Поле 2 с, радіус 160, 20 с базового відновлення, до 5 ворогів',
        'Поле 3 с, радіус 200, 20 с, до 6 ворогів',
      ],
    },
    {
      name: 'Refraction',
      kind: 'extension',
      ranks: [
        'Prismatic Orb завдає на 8% більше шкоди дальній цілі в зовнішній третині поля',
        '+14%; одна найдальша ціль за каст',
      ],
    },
    {
      name: 'Unstable Magic',
      kind: 'extension',
      ranks: [
        'Перший прямий Arcane AoE по ворогу з власним Burn за каст створює вибух на 5% від цього влучання',
        '10% від цього влучання; один вибух за каст',
      ],
    },
    {
      name: 'Arcane Lance',
      kind: 'ability',
      ranks: [
        'Прямий удар смугою, 110% Power до 2 цілей',
        '135% Power до 3 цілей; один вибух Unstable Magic за всі влучання',
      ],
    },
    {
      name: 'Arcane Collapse',
      kind: 'ability',
      ranks: ['Після попередження 0,6 с удар 145% Power у радіусі 125', '175% Power у радіусі 150'],
    },
    {
      name: 'Residual Energy',
      kind: 'extension',
      ranks: ['Arcane Collapse дає наступній Arcane Lance за 4 с +8% шкоди', '+14%; один заряд'],
    },
    {
      name: 'Convergence',
      kind: 'extension',
      ranks: [
        'Перший Orb або Collapse по цілях у власному Black Hole +10% шкоди',
        '+18%; витрачається на один каст за поле',
      ],
    },
    {
      name: 'Singularity',
      kind: 'extension',
      ranks: [
        'Після завершення власного Black Hole наступний Orb протягом 2 с має на 10 одиниць більший радіус',
        'На 20 одиниць більший; сила стягування без змін',
      ],
    },
  ],
} as const satisfies TalentBranch;
