import type { Actions } from './CharacterPanels-actions.tsx';
import type { Player, SceneState } from '@emberfall/core/contracts';
import { Box } from '@mui/material';
import { CLASS_IDS, CLASS_LABELS, characterStats } from '@emberfall/core';
import { classDetails } from './class-details';
import { BaseAttackDescription } from './BaseAttackDescription';

import { ClassCard } from '@emberfall/ui';
import { classSprite, weaponSrc, spellSrc } from './class-art';

export function WardrobePanel({
  me,
  unavailable,
  send,
  scene,
}: Actions & { me?: Player; scene?: SceneState }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
        gap: { xs: 0.5, sm: 1 },
      }}
    >
      {CLASS_IDS.map((id) => {
        const selected = (me?.classId ?? 'warrior') === id;
        const active = selected ? me : undefined;
        const progress = active ?? me?.classes?.[id];
        const stats = characterStats({ ...progress, classId: id });
        const details = classDetails[id];

        return (
          <ClassCard
            key={id}
            title={CLASS_LABELS[id]}
            selected={selected}
            disabled={unavailable || selected || scene?.phase === 'countdown'}
            onSelect={() => {
              return send({ type: 'selectClass', classId: id });
            }}
            portrait={<img src={classSprite(id)} alt={`${CLASS_LABELS[id]} portrait`} />}
            weapon={{
              name: details.weapon,
              description: details.weaponDescription,
              icon: <img src={weaponSrc(id)} alt='' />,
            }}
            spell={{
              name: details.spell,
              description: (
                <BaseAttackDescription
                  player={{ ...progress, classId: id, maxHitpoints: active?.maxHitpoints }}
                  stats={stats}
                  showCooldown
                />
              ),
              icon: <img src={spellSrc(id)} alt='' />,
            }}
            stats={{
              level: progress?.level ?? 1,
              experience: progress?.experience ?? 0,
              maxHitpoints: active?.maxHitpoints ?? stats.maxHitpoints,
              power: active?.effectivePower ?? stats.power,
            }}
          />
        );
      })}
    </Box>
  );
}
