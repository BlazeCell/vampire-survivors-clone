import { cloneDeep } from 'lodash-es';
import { map, merge as rxjsMerge, Subject, tap } from 'rxjs';
import { TrinketStats } from 'src/common/equipment';
import { DeepPartial } from 'src/common/utils/ts-utils';
import { characterStatsInfo } from 'src/data/game-data/character-data/character-data';
import { UpgradeLevel, upgradeLevels } from 'src/data/game-data/upgrade-data';
import Container, { Service } from 'typedi';
import { ServiceGameMetadata } from './service-game-metadata';

type UpgradeUIItemData = {
  key: string,
  name: string,
  image: string,
  viewed: boolean,
  level: number,
  levels: UpgradeLevel[],
}

type UpgradeUIData = {
  isMenuActive: boolean,
  items: UpgradeUIItemData[],
  netBonus: TrinketStats,
  pendingNetBonus: TrinketStats,
  upgradePoints: number,
  hoveredItem: UpgradeUIItemData,
  selectedItem: UpgradeUIItemData,
  pendingItem: UpgradeUIItemData,
  pendingUpgradePoints: number,
}

const _gameMetadata = Container.get(ServiceGameMetadata);

@Service()
export class ServiceMenuUpgrades {
  private _state: UpgradeUIData = {
    isMenuActive: false,
    items: [],
    netBonus: {},
    pendingNetBonus: {},
    upgradePoints: 0,
    hoveredItem: null,
    selectedItem: null,
    pendingItem: null,
    pendingUpgradePoints: 0,
  };

  private _state$ = new Subject<UpgradeUIData>();
  public $ = rxjsMerge(
    this._state$.asObservable(),
    _gameMetadata.$.pipe(
      map(metadata => {
        const state = cloneDeep(this._state);
        state.upgradePoints = metadata.upgradePoints;
  
        state.items = [];
        state.netBonus = {};
        Object.entries(metadata.upgrades).forEach(([key, upgrade]) => {
          const {
            displayName,
            image,
          } = characterStatsInfo[key];
          const {
            viewed,
            level,
          } = upgrade;
          const levels = upgradeLevels[key];
          state.items.push({
            key,
            name: displayName,
            image,
            viewed,
            level,
            levels,
          });
          Object.entries(levels[level].bonus).forEach(([key, bonus]) => {
            const val = (state.netBonus[key] || 0) + bonus;
            // @ts-ignore
            state.netBonus[key] = Math.round(val * 10) / 10;
          });
        });

        if (!state.pendingItem) {
          state.pendingNetBonus = cloneDeep(state.netBonus);
          state.pendingUpgradePoints = state.upgradePoints;
        }
  
        return state;
      }),
    ),
  ).pipe(
    tap(state => this._state = state),
  );

  public update = (delta: DeepPartial<UpgradeUIData>) => {
    const state = {
      ...this._state,
      ...delta
    } as UpgradeUIData;
    this._state$.next(state);
  }

  private calcPendUpgradeLevel = (item: UpgradeUIItemData, level?: number): DeepPartial<UpgradeUIData> => {
    const {
      netBonus,
      upgradePoints,
    } = this._state;

    const pendingNetBonus = cloneDeep(netBonus);

    const pendingItem = cloneDeep(item);
    pendingItem.level = level;

    Object.entries(pendingItem.levels[level].bonus).forEach(([key, bonus]) => {
      const delta = bonus - item.levels[item.level].bonus[key];
      const val = (pendingNetBonus[key] ?? 0) + delta;
      // @ts-ignore
      pendingNetBonus[key] = Math.round(val * 10) / 10;
    });

    const pendingUpgradePoints = upgradePoints - item.levels[level].cost + item.levels[item.level].cost;

    return {
      pendingItem,
      pendingNetBonus,
      pendingUpgradePoints,
    };
  }

  public pendUpgradeLevel = (item: UpgradeUIItemData, level?: number) => {
    const {
      netBonus,
      upgradePoints,
    } = this._state;

    let delta: DeepPartial<UpgradeUIData> = {
      pendingItem: null,
      pendingNetBonus: cloneDeep(netBonus),
      pendingUpgradePoints: upgradePoints,
    }

    if (level !== null) {
      delta = this.calcPendUpgradeLevel(item, level);
    }
    
    this.update({
      hoveredItem: null,
      ...delta,
    });
  }

  public setUpgradeLevel = (item: UpgradeUIItemData, level: number) => {
    let {
      upgradePoints,
    } = this._state;

    upgradePoints = upgradePoints - item.levels[level].cost + item.levels[item.level].cost;

    if (upgradePoints >= 0) {
      _gameMetadata.update({
        upgrades: {
          [item.key]: {
            viewed: true,
            level,
          },
        },
        upgradePoints,
      });

      // The values will have been updated with the metadata update, 
      //   so we retrieve them now as opposed to earlier
      const {
        netBonus,
        items,
      } = this._state;

      const selectedItem = items.find(x => x.key === item.key);

      let pendDelta: DeepPartial<UpgradeUIData> = {
        pendingItem: null,
        pendingNetBonus: cloneDeep(netBonus),
        pendingUpgradePoints: upgradePoints,
      }

      if (item.level > level && level > 0) {
        pendDelta = this.calcPendUpgradeLevel(selectedItem, level - 1);
      }
      else
      if (item.level < level && level < item.levels.length - 1) {
        pendDelta = this.calcPendUpgradeLevel(selectedItem, level + 1);
      }

      this.update({
        selectedItem,
        hoveredItem: null,
        ...pendDelta,
      });
    }
  }
}