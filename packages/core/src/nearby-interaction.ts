import { forestDistance } from './forest-distance.ts';
import { anvilInRange } from './anvil-in-range.ts';
import { ANVIL } from './anvil.ts';
import { FOREST_PORTAL, INTERACTION_RADIUS, LOBBY_PORTAL } from './definitions/worlds/forest.ts';
import { COLLISION } from './definitions/collision.ts';
import { WARDROBE, BUILDINGS } from './world.ts';
import { ENCHANTING_STATION } from './enchanting-station.ts';
import { SCROLL_DESK } from './scroll-desk.ts';
import { MAGE_TOWER } from './mage-tower.ts';
import { buildingDoorway } from './building-doorway.ts';
import { nearbyTrader } from './nearby-trader.ts';

// Existing interaction calibration matches the wardrobe and building doorway artwork.
const WARDROBE_RADIUS = 55;
const mageTowerDoorway = buildingDoorway(MAGE_TOWER);

export function nearbyInteraction(
  player: { x: number; y: number; scene?: string; hitpoints: number },
  ended = false,
  portals: { x: number; y: number }[] = [FOREST_PORTAL],
  npcs?: readonly { id: string; name: string; x: number; y: number }[],
) {
  if (player.hitpoints <= 0) {
    return null;
  }

  if (player.scene === 'forest') {
    const portal = portals.find((p) => {
      return forestDistance(player, p) < INTERACTION_RADIUS;
    });

    return ended && portal ? { id: 'return', name: 'Return to village', ...portal } : null;
  }

  const distance = (point: { x: number; y: number }) => {
    return forestDistance({ x: player.x, y: player.y + COLLISION.feetOffset }, point);
  };

  if (distance(LOBBY_PORTAL) < INTERACTION_RADIUS) {
    return { id: 'portal', name: 'Portal', ...LOBBY_PORTAL };
  }

  if (distance(WARDROBE) < WARDROBE_RADIUS) {
    return { id: 'wardrobe', name: 'Wardrobe', ...WARDROBE };
  }

  if (anvilInRange(player)) {
    return ANVIL!;
  }

  const trader = nearbyTrader(player, npcs);

  const towerDistance = distance(mageTowerDoorway);
  const stationDistance = ENCHANTING_STATION ? distance(ENCHANTING_STATION) : Infinity;
  const serviceDistance = Math.min(towerDistance, stationDistance);
  const traderDistance = trader ? distance(trader) : Infinity;
  const deskDistance = SCROLL_DESK ? distance(SCROLL_DESK) : Infinity;

  if (deskDistance < Math.min(INTERACTION_RADIUS, serviceDistance, traderDistance)) {
    return SCROLL_DESK!;
  }

  if (serviceDistance < Math.min(INTERACTION_RADIUS, traderDistance)) {
    return towerDistance < stationDistance
      ? { id: MAGE_TOWER.id, name: MAGE_TOWER.name, x: MAGE_TOWER.doorX, y: MAGE_TOWER.y }
      : ENCHANTING_STATION!;
  }

  if (trader) {
    return { id: trader.id, name: trader.name, x: trader.x, y: trader.y };
  }

  const building = BUILDINGS.find((b) => {
    return (
      b.id !== 'inn' && b.id !== 'mage-tower' && distance(buildingDoorway(b)) < INTERACTION_RADIUS
    );
  });

  return building
    ? { id: building.id, name: building.name, x: building.doorX, y: building.y }
    : null;
}
