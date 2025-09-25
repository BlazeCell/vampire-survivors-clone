import { clone } from 'lodash-es';
import { EquippedWeapon, WeaponConfig, WeaponStats } from 'src/common/equipment';
import { recyclerGameIntervals } from 'src/common/game/game-interval';
import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { delayFor } from 'src/common/utils/utils';
import { ServiceApp } from 'src/state/services/service-app';
import Container from 'typedi';

type WeaponOptions<T = any> = Omit<WeaponConfig, 'compose' | 'isWeapon' | 'isTrinket'> & {
  launchVolleyShot: (object: GameObject, state: GameState, stats: WeaponStats, weaponData: T) => void;
  weaponData?: T,
};

const _app = Container.get(ServiceApp);

export class Weapon<T = any> implements WeaponConfig {
  name: string;
  description: string;
  isWeapon: boolean;
  isTrinket: boolean;
  levels: Partial<WeaponStats>[];
  launchVolleyShot: (object: GameObject, state: GameState, stats: WeaponStats, weaponData: T) => void;
  weaponData: T;

  constructor(
    options: WeaponOptions,
  ) {
    this.name = options.name;
    this.description = options.description;
    this.isWeapon = true;
    this.isTrinket = false;
    this.levels = options.levels;
    this.launchVolleyShot = options.launchVolleyShot;
    this.weaponData = options.weaponData ?? null;
  }
  
  compose = (object: GameObject) => {
    const config = this;
    const stats = <WeaponStats>{...config.levels[0]};
    const attackDelay = 1.0 / stats.attackSpeed;
    const weapon: EquippedWeapon = {
      config,
      stats,
      weaponData: clone(this.weaponData),
      intervalAttack: recyclerGameIntervals.compose({
        delay: attackDelay,
        onTrigger: async () => {
          if (weapon.stats.level > 0) {
            let volleyAmmount = stats.volleyAmount;
            const volleyDelay = 1.0 / stats.volleySpeed;
            while (volleyAmmount > 0) {
              const state = _app.getState();
              this.launchVolleyShot(object, state, weapon.stats, weapon.weaponData);
              --volleyAmmount;
              await delayFor(volleyDelay);
            }
          }
        },
      }),
      reclaim: (object: GameObject) => {
        weapon.intervalAttack.reclaim();
      },
    };

    return weapon;
  }
}