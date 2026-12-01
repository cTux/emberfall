export type TalentValue =
  | readonly [
      stat:
        | 'power'
        | 'powerMultiplier'
        | 'companionPower'
        | 'companionAuraPower'
        | 'summonPower'
        | 'ownHealth'
        | 'ownBarrier'
        | 'barrierPower'
        | 'range',
      base: number,
    ]
  | readonly [stat: 'healingReach' | 'cooldown'];

export type TalentRankText = string | readonly (string | TalentValue)[];

export function talentRankText(strings: TemplateStringsArray, ...values: (number | TalentValue)[]) {
  return strings.flatMap((text, index) => {
    const value = values[index];

    return value === undefined ? [text] : [text, typeof value === 'number' ? String(value) : value];
  });
}
