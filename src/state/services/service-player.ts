import { cloneDeep, isEqual } from 'lodash-es';
import { distinctUntilChanged, map } from 'rxjs';
import { calcEquipment, EquippedWeapon, isEquippedWeapon, ItemConfig, ItemData } from 'src/common/equipment';
import { swapRemoveAt } from 'src/common/utils/array-utils';
import { weaponAura } from 'src/data/weapons/weapon-aura';
import { weaponChakram } from 'src/data/weapons/weapon-chakram';
import { EquippedLoadout } from 'src/state/behaviors/behavior-loadout';
import { ServiceApp } from 'src/state/services/service-app';
import { randInt } from 'three/src/math/MathUtils';
import Container, { Service } from 'typedi';

const _app = Container.get(ServiceApp);

@Service()
export class ServicePlayer {
  private _itemPoolBase: ItemConfig[] = [
    weaponAura,
    weaponChakram,
  ];

  public loadout$ =  _app.$.pipe(
    map(({ player }) => <EquippedLoadout>player?.behaviorProps?.loadout),
  );
  public acquiredEquipment$ = this.loadout$.pipe(
    map((loadout) => {
      const result = <ItemData[]>[
        ...loadout.weapons,
        ...loadout.trinkets,
      ].map(x => cloneDeep({...x}));
      return result;
    }),
    distinctUntilChanged<ItemData[]>(isEqual),
  );
  
  public levelPool$ = this.acquiredEquipment$.pipe(
    map((poolAcquired) => {
      const poolUnacquired: ItemData[] = this._itemPoolBase
        .filter(x => !poolAcquired.some(item => item.config.name === x.name))
        .map(config => calcEquipment(config, 1))
      ;
      poolAcquired = poolAcquired
        .filter(x => x.stats.level < x.config.levels.length)
        .map(item => calcEquipment(item.config, item.stats.level + 1))
      ;

      const randPop = <T>(arr: T[]) => {
        if (!arr.length) {
          return null;
        }
        const indexPop = randInt(0, arr.length - 1);
        const item = arr[indexPop];

        // Remove all copies of the item from the array
        let index = -1;
        while ((index = arr.findIndex(x => x === item)) > -1) {
          swapRemoveAt(arr, index);
        }
        return item;
      }

      const guaranteedAcquiredItem = randPop(poolAcquired);
      // Weight acquired items x2
      const pool = [
        ...poolAcquired,
        ...poolAcquired,
        ...poolUnacquired,
      ];
      const results = [
        guaranteedAcquiredItem,
        randPop(pool),
        randPop(pool),
        randPop(pool),
      ].filter(x => !!x);
      
      return results;
    }),
  )

  public applyLevelUp = (itemTarget: ItemData) => {
    const player = _app.getState().player;
    const loadout: EquippedLoadout = player.behaviorProps.loadout;

    let equipment: ItemData;
    if (itemTarget.config.isWeapon) {
      equipment = loadout.weapons.find(x => x.config.name === itemTarget.config.name);
      if (!equipment) {
        equipment = itemTarget.config.compose(player);
        loadout.weapons.push(<EquippedWeapon>equipment);
      }
    }
    else
    if (itemTarget.config.isTrinket) {
      equipment = loadout.trinkets.find(x => x.config.name === itemTarget.config.name);
      if (!equipment) {
        equipment = itemTarget.config.compose(player);
        loadout.trinkets.push(equipment);
      }
    }
    else {
      console.error('ERROR: [service-player] Level up cannot be applied to item that is neither a weapon or a trinket.');
      return;
    }

    equipment.stats = itemTarget.stats;

    if (isEquippedWeapon(equipment)) {
      equipment.intervalAttack.reset(1.0 / equipment.stats.attackSpeed, false);
    }
  }
}