import { VILLAGE_DEFINITION } from './definitions/worlds/village.ts';

export const SCROLL_DESK = VILLAGE_DEFINITION.workstations.find((station) => {
  return station.id === 'scroll-desk';
});
