import type { TalentBranch } from './talent-branch.ts';

export const weaponMasteryTalents = {
  name: 'Weapon Mastery',
  talents: [
    {
      name: 'Follow Through',
      kind: 'extension',
      ranks: [
        'The first secondary target of a basic cleave takes 10% more damage',
        'The first secondary target takes 20% more damage',
      ],
    },
    {
      name: 'Cleaving Strike',
      kind: 'ability',
      ranks: [
        'Sweeps up to 3 targets in an arc in front of you for 260% Power',
        '320% Power to up to 4 targets',
      ],
    },
    {
      name: 'Whirlwind',
      kind: 'ability',
      ranks: [
        'Hits twice around you, 0.4 seconds apart, for 150% Power each',
        'Hits twice around you, 0.4 seconds apart, for 190% Power each',
      ],
    },
    {
      name: 'Advancing Storm',
      kind: 'extension',
      ranks: [
        "Whirlwind's final hit deals 10% more damage to one target in front of you",
        '18% more damage to one target in front of you. You stay in place',
      ],
    },
    {
      name: 'Second Impact',
      kind: 'extension',
      ranks: [
        'Cleaving Strike adds one delayed hit for 25% Power against the primary target',
        'The delayed hit deals 40% Power',
      ],
    },
    {
      name: 'Earthshatter',
      kind: 'ability',
      ranks: ['Hits up to 3 enemies in a line for 340% Power', '420% Power to up to 4 enemies'],
    },
    {
      name: 'Execution',
      kind: 'ability',
      ranks: [
        'Hits for 420% Power and deals 25% more damage to a target below 25% HP',
        '520% Power and 40% more damage to targets below 25% HP',
      ],
    },
    {
      name: 'Fault Lines',
      kind: 'extension',
      ranks: [
        'Earthshatter deals 10% more damage to the first enemy it hits after the primary target',
        '20% more damage to the first secondary target',
      ],
    },
    {
      name: 'Battle Rhythm',
      kind: 'extension',
      ranks: [
        'After two basic slashes, your next Cleaving Strike or Whirlwind deals 10% more damage',
        '20% more damage after two basic slashes, with one charge per cast',
      ],
    },
    {
      name: 'Killing Momentum',
      kind: 'extension',
      ranks: [
        'An Execution kill increases the damage of your next basic slash within 4 seconds by 10%',
        '18% more damage, with one charge',
      ],
    },
  ],
} as const satisfies TalentBranch;
