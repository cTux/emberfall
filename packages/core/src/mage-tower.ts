import { BUILDINGS } from './world.ts';

export const MAGE_TOWER = BUILDINGS.find((building) => {
  return building.id === 'mage-tower';
})!;
