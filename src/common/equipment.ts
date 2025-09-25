import { GameState } from 'src/common/game/game-state';
import { Dict, Expand } from 'src/common/utils/ts-utils';
import { GameInterval } from './game/game-interval';
import { GameObject } from './game/game-object';

export type WeaponStats = Expand<{
  level: number,
  power: number,
  piercing: number,
  knockback: number,
  area: number,
  duration: number,
  projectileSpeed: number,
  precision: number,
  attackSpeed: number,
  volleyAmount: number,
  volleySpeed: number, // time between volley shots
  viciousness: number, // time between damaging the same target with the same damage source
}>;

export type TrinketStats = Expand<Partial<{
  moveSpeed: number,
  healthMax: number,
  healthRegen: number,
  shieldsMax: number,
  shieldsRegen: number,
  repulsionPriority: number,
  repulsesMax: number,
  repulsesRegen: number,
  armor: number, // damage resist
  knockbackResist: number,
  dampeningResist: number,
  frostResist: number,
  revives: number,
  luck: number,
  growth: number,
  greed: number,
  domain: number,
} & WeaponStats>>;

export const defaultWeaponStats: WeaponStats = {
  level: 0,
  power: 0,
  piercing: 0,
  knockback: 0,
  area: 0,
  duration: 0.1,
  projectileSpeed: 0,
  precision: 1,
  attackSpeed: 1,
  volleyAmount: 1,
  volleySpeed: 1,
  viciousness: 1,
};

type ItemStats = WeaponStats | TrinketStats;

export type ItemConfig<T extends ItemStats = TrinketStats> = {
  name: string,
  description: string,
  isWeapon: boolean,
  isTrinket: boolean,
  levels: Partial<T>[],
  compose: (object: GameObject) => ItemData<T>,
};

export type WeaponConfig = Expand<ItemConfig<WeaponStats>>;
export type TrinketConfig = Expand<ItemConfig<TrinketStats>>;

export type ItemData<Stats extends ItemStats = TrinketStats> = {
  config: Expand<ItemConfig<Stats>>,
  stats: Stats,
};
export type WeaponData = ItemData<WeaponStats>;
export type TrinketData = ItemData<TrinketStats>;

export const calcEquipmentStats = <T extends ItemStats>(config: ItemConfig<T>, level: number) => {
  // Setup the default stats
  let stats: T = <T>{};
  if (config.isWeapon) {
    stats = <T>{ ...defaultWeaponStats };
  }

  // Overwrite the defaults with the first level
  if (level > 0) {
    stats = {
      ...stats,
      ...config.levels[0],
    }
  }
  // Add the remaining levels
  for (let index = 1; index < level; ++index) {
    let levelStats = <Dict<number>>config.levels[index];
    for (let key in levelStats) {
      stats[key] += levelStats[key];
    }
  }

  stats.level = level;

  return stats;
}

export const calcEquipment = <T extends ItemStats>(config: ItemConfig<T>, level: number) => {
  const stats = calcEquipmentStats(config, level);
  return <ItemData<T>>{
    config,
    stats,
  }
}

export type EquippedWeapon<T = any> = Expand<WeaponData & {
  intervalAttack: GameInterval,
  weaponData: T,
  reclaim: (object: GameObject) => void,
  update?: (object: GameObject, state: GameState) => void,
}>;
export const isEquippedWeapon = (item: ItemData): item is EquippedWeapon => item.config.isWeapon;
export type EquippedTrinket = TrinketData;