import { VILLAGE_DEFINITION } from './definitions/worlds/village.ts';

export const ENCHANTING_STATION = VILLAGE_DEFINITION.workstations.find((station) => {
  return station.id === 'enchanting-station';
});
