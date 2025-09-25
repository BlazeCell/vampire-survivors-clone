import { CollisionLayer } from 'src/common/constants';
import { PrefabRecycler } from 'src/common/data-structures/prefab-recycler';
import { PrefabNode } from 'src/common/game/game-object';
import { Dict } from 'src/common/utils/ts-utils';
import { deepMerge } from 'src/common/utils/utils';
import { prefabCharacter_GigaGuy } from 'src/data/prefabs/prefab-character-giga-guy';
import { weaponAura } from 'src/data/weapons/weapon-aura';
import { weaponChakram } from 'src/data/weapons/weapon-chakram';
import { BehaviorCharacter } from 'src/state/behaviors/behavior-character';
import { BehaviorLoadout } from 'src/state/behaviors/behavior-loadout';
import { BehaviorMoveByInput } from 'src/state/behaviors/behavior-move-by-input';
import { BehaviorOverrideProps } from 'src/state/behaviors/behavior-override-props';
import { RenderLayer } from 'src/state/behaviors/behavior-sprite-instance';
import { MathUtils } from 'three';
import { CharacterData, CharacterStats } from './character-data';
import { BehaviorCustomUpdate } from 'src/state/behaviors/behavior-custom-update';
import { ColliderPropsAABB } from '../../../common/game/collision';

const defaultPlayerStats: CharacterStats = {
  exp: 0,
  moveSpeed: 150,
  healthMax: 100,
  healthRegen: 0,
  shieldsMax: 0,
  shieldsRegen: 0,
  repulsionPriority: 0,
  repulsesMax: 0,
  repulsesRegen: 0,
  armor: 0,
  knockbackResist: 0,
  dampeningResist: 0,
  frostResist: 0,
  revives: 0,
  luck: 1,
  growth: 1,
  greed: 1,
  domain: 0,
  power: 1,
  piercing: 0,
  knockback: 1,
  area: 1,
  duration: 1,
  projectileSpeed: 1,
  precision: 1,
  attackSpeed: 1,
  volleyAmount: 0,
  volleySpeed: 1,
  viciousness: 1,
};

export const PlayerCharacterName = {
  GigaGuy: 'Giga Guy',
  GigaGuy1: 'Giga Guy Clone 1',
  GigaGuy2: 'Giga Guy Clone 2',
  GigaGuy3: 'Giga Guy Clone 3',
  GigaGuy4: 'Giga Guy Clone 4',
  GigaGuy5: 'Giga Guy Clone 5',
  GigaGuy6: 'Giga Guy Clone 6',
  GigaGuy7: 'Giga Guy Clone 7',
  GigaGuy8: 'Giga Guy Clone 8',
  GigaGuy9: 'Giga Guy Clone 9',
  GigaGuy10: 'Giga Guy Clone 10',
  GigaGuy11: 'Giga Guy Clone 11',
  GigaGuy12: 'Giga Guy Clone 12',
  GigaGuy13: 'Giga Guy Clone 13',
  GigaGuy14: 'Giga Guy Clone 14',
  GigaGuy15: 'Giga Guy Clone 15',
  GigaGuy16: 'Giga Guy Clone 16',
  GigaGuy17: 'Giga Guy Clone 17',
  GigaGuy18: 'Giga Guy Clone 18',
  GigaGuy19: 'Giga Guy Clone 19',
  GigaGuy20: 'Giga Guy Clone 20',
  GigaGuy21: 'Giga Guy Clone 21',
  GigaGuy22: 'Giga Guy Clone 22',
  GigaGuy23: 'Giga Guy Clone 23',
  GigaGuy24: 'Giga Guy Clone 24',
  GigaGuy25: 'Giga Guy Clone 25',
  GigaGuy26: 'Giga Guy Clone 26',
  GigaGuy27: 'Giga Guy Clone 27',
  GigaGuy28: 'Giga Guy Clone 28',
  GigaGuy29: 'Giga Guy Clone 29',
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type PlayerCharacterName = typeof PlayerCharacterName[keyof typeof PlayerCharacterName];

export const playerCharacterDatas = Object.values(PlayerCharacterName).reduce(
  (result, name) => {
    let description = 'The guy that gigas the hardest.';
    // let weapon = weaponAura;
    let weapon = weaponChakram;
    // let weapon = weaponBoltBarrage;
    const stats = { ...defaultPlayerStats };
    const isClone = name.includes('Clone');
    if (isClone) {
      description = 'A clone of the guy that gigas the hardest.';
      // weapon = weaponChakram;
      weapon = weaponAura;
      // Randomly increase and decrease some stats for the clone
      const names = Object.keys(stats).filter(name => !!stats[name]);
      const indexUp = MathUtils.randInt(0, names.length);
      const indexDown = MathUtils.randInt(0, names.length);
      stats[names[indexUp]] *= 1.5;
      stats[names[indexDown]] *= 0.5;
    }
    result[name] = {
      name,
      description,
      stats,
      weapon,
    };
    return result;
  },
  <Dict<CharacterData>>{},
);

export const playerPrefabs = Object.values(PlayerCharacterName).reduce(
  (result, name) => {
    const {
      stats,
      weapon,
    } = playerCharacterDatas[name];
    result[name] = deepMerge(
      prefabCharacter_GigaGuy,
      {
        name,
        behaviors: [
          new BehaviorCharacter(stats),
          new BehaviorLoadout({
            weapons: [
              weapon,
            ],
            trinkets: [],
            startingWeapons: [
              weapon,
            ],
          }),
          new BehaviorMoveByInput(),
          new BehaviorOverrideProps({
            sprite: {
              layer: RenderLayer.Player,
            },
            collider: {
              layer: CollisionLayer.Player,
            }
          }),
          // new BehaviorCustomUpdate({
          //   update: (object, state) => {
          //     const collider = <ColliderPropsAABB>object.behaviorProps.collider;
          //     console.log('[d] collider.boundsLine', collider.boundsLine);
          //     console.log('[d] same scene', collider.boundsLine.parent === state.debugScene);
          //     console.log('[d] bounds scene', collider.boundsLine.parent);
          //     console.log('[d] active scene', state.debugScene);
          //   }
          // })
        ],
        // children: [
        //   {
        //     pos: Vec2(100, 100),
        //     behaviors: [
        //       new BehaviorPointLight({
        //         range: 200,
        //         color: Vec3(1, 1, 1),
        //         intensity: 0.5,
        //       }),
        //     ]
        //   }
        // ],
      }
    );
    return result;
  },
  <Dict<PrefabNode>>{},
);

export const playerRecylcers = Object.values(PlayerCharacterName).reduce(
  (result, name) => {
    result[name] = new PrefabRecycler(playerPrefabs[name]);
    return result;
  },
  <Dict<PrefabRecycler>>{},
);