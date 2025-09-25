import { PrefabRecycler } from 'src/common/data-structures/prefab-recycler';
import { Dict } from 'src/common/utils/ts-utils';
import { prefabEnemy_Dummy } from 'src/data/prefabs/prefab-enemy-dummy';
import { prefabEnemy_NegaGuy } from 'src/data/prefabs/prefab-enemy-nega-guy';

// const defaultEnemyStats: CharacterStats = {
//   exp: 0,
//   moveSpeed: 70,
//   healthMax: 100,
//   healthRegen: 0,
//   shieldsMax: 0,
//   shieldsRegen: 0,
//   repulsionPriority: 0,
//   repulsesMax: 0,
//   repulsesRegen: 0,
//   armor: 0,
//   knockbackResist: 0,
//   dampeningResist: 0,
//   frostResist: 0,
//   revives: 0,
//   luck: 1,
//   growth: 1,
//   greed: 1,
//   domain: 0,
//   power: 1,
//   piercing: 0,
//   knockback: 1,
//   area: 1,
//   duration: 1,
//   projectileSpeed: 1,
//   precision: 1,
//   attackSpeed: 1,
//   volleyAmount: 0,
//   volleySpeed: 1,
//   viciousness: 1,
// };

export const EnemyCharacterName = {
  Dummy: prefabEnemy_Dummy.name,
  NegaGuy: prefabEnemy_NegaGuy.name,
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type EnemyCharacterName = typeof EnemyCharacterName[keyof typeof EnemyCharacterName];

export const enemyCharacterData: Dict<PrefabRecycler> = {
  [EnemyCharacterName.Dummy]: new PrefabRecycler(prefabEnemy_Dummy),
  [EnemyCharacterName.NegaGuy]: new PrefabRecycler(prefabEnemy_NegaGuy),
}
