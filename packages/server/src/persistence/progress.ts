// Legacy saves convert levels above twenty to paragon without changing the existing migration.
const LEGACY_LEVEL_CAP = 20;
// Version two is the persisted format that moves shared storage outside individual classes.
const STOREHOUSE_FORMAT_VERSION = 2;

import { normalizeTalents, saveTalentVitals, type createGame } from '@emberfall/core';
import type { CharacterProgress, ClassId, Player } from '@emberfall/core/contracts';

export function createProgressCodec(context: ReturnType<typeof createGame>) {
  const {
    freshStorages,
    storehouseSchema,
    addItem,
    CONSUMABLES,
    STORAGE_SLOTS,
    progressSchema,
    classSchema,
    starterEquipment,
    validateClassEquipment,
    syncEquipmentVitals,
  } = context.rules;
  const CLASS_IDS = context.registries.classes.values().map((player) => {
    return player.id;
  });
  const INITIAL_PROGRESS = context.registries.settings.require('initialProgress')
    .value as CharacterProgress;
  const freshProgress = (classId?: ClassId): CharacterProgress => {
    return {
      ...structuredClone(INITIAL_PROGRESS),
      storages: freshStorages(),
      ...(classId ? { equipment: starterEquipment(classId) } : {}),
    };
  };

  function classProgress(value: unknown, classId: ClassId): CharacterProgress {
    const progress = progressSchema.parse(value);
    progress.paragon = (progress.paragon ?? 0) + Math.max(0, progress.level - LEGACY_LEVEL_CAP);
    progress.level = Math.min(LEGACY_LEVEL_CAP, progress.level);
    normalizeTalents(progress, classId);
    progress.coins ??= 0;
    progress.backpack ??= [];
    progress.storages ??= freshStorages();
    progress.equipment = validateClassEquipment(
      progress.equipment ?? starterEquipment(classId),
      classId,
    );
    const derived = { ...progress, classId } as Player;
    syncEquipmentVitals(derived);

    return progressSchema.parse(derived);
  }

  function decodeProgress(raw: string) {
    const data = JSON.parse(raw);

    if (data.classes) {
      for (const id of Object.keys(data.classes)) {
        if (!context.registries.classes.has(id)) {
          throw new Error(
            `Save contains unknown class '${id}'; load its mod before opening this save`,
          );
        }
      }
    }

    if (
      data.formatVersion !== undefined &&
      data.formatVersion !== 1 &&
      data.formatVersion !== STOREHOUSE_FORMAT_VERSION
    ) {
      throw new Error('Unsupported save format');
    }

    const classId: ClassId = data.classes ? classSchema.parse(data.classId) : 'warrior';
    const classes = Object.fromEntries(
      CLASS_IDS.map((id) => {
        return [
          id,
          classProgress(
            data.classes?.[id] ?? (id === 'warrior' && !data.classes ? data : freshProgress(id)),
            id,
          ),
        ];
      }),
    ) as Record<ClassId, CharacterProgress>;
    let storehouse;

    if (data.formatVersion === STOREHOUSE_FORMAT_VERSION) {
      storehouse = storehouseSchema.parse(data.storehouse);
    } else {
      storehouse = { coins: 0, storages: freshStorages() };
      const order = [
        classId,
        ...CLASS_IDS.filter((id) => {
          return id !== classId;
        }),
      ];

      for (const id of order) {
        const progress = classes[id];
        storehouse.coins += progress.coins ?? 0;

        for (const [tab, storage] of progress.storages!.entries()) {
          const destination = storehouse.storages[tab];
          const defaultName = `Storage ${tab + 1}`;

          if (destination.name === defaultName && storage.name !== defaultName) {
            destination.name = storage.name;
          }

          for (const item of storage.items) {
            const stacks =
              Object.hasOwn(CONSUMABLES, item.itemId) &&
              destination.items.some((entry) => {
                return entry.itemId === item.itemId;
              });

            if (destination.items.length < STORAGE_SLOTS || stacks) {
              addItem(destination.items, item, STORAGE_SLOTS);
            } else {
              addItem(progress.backpack!, item, Number.MAX_SAFE_INTEGER);
            }
          }
        }
      }

      storehouse = storehouseSchema.parse(storehouse);
    }

    for (const id of CLASS_IDS) {
      delete classes[id].coins;
      delete classes[id].storages;
    }

    return { classId, classes, storehouse, progress: { ...classes[classId], ...storehouse } };
  }

  function selectClassProgress(player: Player, classId: ClassId) {
    const previousId = player.classId ?? 'warrior';
    const classes = {
      ...player.classes,
      [previousId]: progressSchema.parse(saveTalentVitals(player)),
    } as Record<ClassId, CharacterProgress>;
    const next = classProgress(classes[classId] ?? freshProgress(classId), classId);
    delete next.coins;
    delete next.storages;
    delete classes[previousId].coins;
    delete classes[previousId].storages;
    const updated = {
      ...player,
      ...next,
      classId,
      classes,
      talents: next.talents ?? {},
      talentSlots: next.talentSlots,
      talentVersion: next.talentVersion,
      tactics: next.tactics,
      attackTargetId: undefined,
      equipmentItems: next.equipmentItems,
      scrollBuffs: next.scrollBuffs,
      attackAt: undefined,
      attackAngle: undefined,
      bear: undefined,
      imp: undefined,
      talentSpeed: undefined,
      talentBuffIndicators: undefined,
      talentHealthBonus: undefined,
    };

    return updated;
  }

  return { classIds: CLASS_IDS, freshProgress, classProgress, decodeProgress, selectClassProgress };
}
