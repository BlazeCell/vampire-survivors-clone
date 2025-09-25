import { calcEquipmentStats, EquippedTrinket, EquippedWeapon, TrinketConfig, WeaponConfig } from 'src/common/equipment';
import { Behavior } from 'src/common/game/behavior';
import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';

type EquipmentOptions = {
  weapons: WeaponConfig[],
  trinkets?: TrinketConfig[],
  startingWeapons?: WeaponConfig[],
  startingTrinkets?: TrinketConfig[],
};
type EquipmentSettings = Required<EquipmentOptions>;
export type EquippedLoadout = {
  weapons: EquippedWeapon[],
  trinkets: EquippedTrinket[],
};
export class BehaviorLoadout extends Behavior {
  private props: EquipmentSettings;
  constructor(
    options: EquipmentOptions,
  ) {
    super();
    let {
      weapons,
      trinkets = [],
      startingWeapons = [],
      startingTrinkets = [],
    } = options;

    if (weapons.length < 1) {
      console.error(`ERROR: [BehaviorLoadout] no weapons available!`);
    }

    this.props = {
      weapons,
      trinkets,
      startingWeapons,
      startingTrinkets,
    };
  }

  compose = (object: GameObject, state: GameState) => {
    const loadout = object.behaviorProps.loadout = <EquippedLoadout>{
      weapons: [],
      trinkets: [],
    };

    this.props.startingWeapons.forEach(config => {
      const equipment = <EquippedWeapon>config.compose(object);
      equipment.stats = calcEquipmentStats(config, 1);
      equipment.intervalAttack.reset(1.0 / equipment.stats.attackSpeed, false);
      loadout.weapons.push(equipment);
    });
    this.props.startingTrinkets.forEach(config => {
      const equipment = <EquippedTrinket>config.compose(object);
      equipment.stats = calcEquipmentStats(config, 1);
      loadout.trinkets.push(equipment);
    });
  }
  reclaim = (object: GameObject, state: GameState) => {
    const loadout: EquippedLoadout = object.behaviorProps.loadout;

    // Clean up any equipped weapons
    for (let index = loadout.weapons.length - 1; index > -1; --index) {
      loadout.weapons[index].reclaim(object);
    }

    delete object.behaviorProps.loadout;
  }
  update = (object: GameObject, state: GameState) => {
    const loadout: EquippedLoadout = object.behaviorProps.loadout;
    loadout.weapons.forEach(weapon => {
      weapon.update?.(object, state);
    });
  }
}