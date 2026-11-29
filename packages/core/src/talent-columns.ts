import { redesignedTalents } from './talent-redesign/redesigned-talents.ts';

export const TALENT_COLUMNS: Readonly<Record<string, readonly string[]>> = Object.fromEntries(
  Object.entries(redesignedTalents.branches).map(([classId, branches]) => {
    return [
      classId,
      branches.map((branch) => {
        return branch.name;
      }),
    ];
  }),
);
