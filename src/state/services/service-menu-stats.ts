import { sum } from 'lodash-es';
import { BehaviorSubject, combineLatest, map } from 'rxjs';
import { defaultWeaponStats, ItemData } from 'src/common/equipment';
import { DeepPartial, Dict } from 'src/common/utils/ts-utils';
import {
  CharacterData,
  CharacterStatField,
  CharacterStatFieldLeft,
  CharacterStatFieldRight,
  StatAggregate,
  StatBreakdown,
  StatData,
  StatHighlightType,
  characterStatsInfo,
  statDescChar,
  statDescWep
} from 'src/data/game-data/character-data/character-data';
import { ServiceMenuUpgrades } from 'src/state/services/service-menu-upgrades';
import Container, { Service } from 'typedi';

type StatsState = {
  showEquipmentStats: boolean,
  showBreakdown: boolean,
  statSelected: CharacterStatField,
  statHovered: CharacterStatField,
  characterSelected: CharacterData,
  characterHovered: CharacterData,
  equipmentSelected: ItemData,
  equipmentPending: ItemData,
  equipmentHovered: ItemData,
}

const _menuUpgrades = Container.get(ServiceMenuUpgrades);

@Service()
export class ServiceMenuStats {
  private _state: StatsState = {
    showEquipmentStats: false,
    showBreakdown: false,
    statSelected: CharacterStatField.Domain,
    statHovered: null,
    characterSelected: null,
    characterHovered: null,
    equipmentSelected: null,
    equipmentPending: null,
    equipmentHovered: null,
  }
  private _state$ = new BehaviorSubject(this._state);
  public $ = combineLatest([
    _menuUpgrades.$,
    this._state$.asObservable(),
  ]).pipe(
    map(([
      upgradesState,
      state,
    ]) => {
      const {
        netBonus,
        pendingNetBonus,
        pendingItem: upgradePending,
        hoveredItem: upgradeHovered,
        selectedItem: upgradeSelected,
      } = upgradesState || {};

      const {
        showEquipmentStats,
        statSelected,
        characterSelected,
        characterHovered,
        equipmentSelected,
        equipmentPending,
        equipmentHovered,
      } = state;

      let sourceSelected: Dict<number> = null;
      let sourceHovered: Dict<number> = null;

      if (showEquipmentStats) {
        // NOTE: Might need additional handling for trinkets
        sourceSelected = equipmentSelected?.stats ?? defaultWeaponStats;
        sourceHovered = equipmentHovered?.stats ?? equipmentPending?.stats;
      }
      else {
        sourceSelected = characterSelected?.stats;
        sourceHovered = characterHovered?.stats;
      }

      const upgradeActive = upgradeHovered?.levels[upgradeHovered.level] ?? upgradeSelected?.levels[upgradeSelected.level];

      //
      // Stats
      //
      let stats: Dict<StatData> = {};
      if (sourceSelected) {
        stats = Object.entries(sourceSelected).reduce(
          (stats, [name, value]) => {
            const bonus = netBonus[name] ?? 0;

            const agg = <StatAggregate>{
              selected: {
                base: value,
                total: value + bonus,
                baseChange: StatHighlightType.None,
                totalChange: StatHighlightType.None,
              }
            };
            if (name in (upgradeActive?.bonus || {})) {
              agg.selected.totalChange = StatHighlightType.Highlight;
            }
            if (!!upgradePending) {
              const pendingBonus = pendingNetBonus[name] ?? bonus;

              const base = sourceSelected[name];
              const total = sourceSelected[name] + pendingBonus;
              agg.hovered = {
                base,
                total,
                baseChange: StatHighlightType.None,
                totalChange: (
                  pendingBonus > bonus ?
                  StatHighlightType.Positive :
                  pendingBonus < bonus ?
                  StatHighlightType.Negative :
                  StatHighlightType.None
                ),
              }
            }
            else
            if (sourceHovered) {
              const base = sourceHovered[name];
              const total = sourceHovered[name] + bonus;
              agg.hovered = {
                base,
                total,
                baseChange: (
                  base > agg.selected.base ?
                  StatHighlightType.Positive :
                  base < agg.selected.base ?
                  StatHighlightType.Negative :
                  StatHighlightType.None
                ),
                totalChange: (
                  total > agg.selected.total ?
                  StatHighlightType.Positive :
                  total < agg.selected.total ?
                  StatHighlightType.Negative :
                  StatHighlightType.None
                ),
              }
            }
            const info = characterStatsInfo[name];
            stats[name] = <StatData>{
              name,
              ...info,
              ...agg,
            };;
            return stats;
          },
          <Dict<StatData>>{}
        );
      }

      const statNamesLeft = Object.values(CharacterStatFieldLeft);
      const statsLeft = statNamesLeft.map((name) => stats[name]).filter(x => x);

      const statNamesRight = Object.values(CharacterStatFieldRight);
      const statsRight = statNamesRight.map((name) => stats[name]).filter(x => x);

      
      //
      // Breakdown
      //
      let statBreakdown: StatBreakdown = null;
      if (statSelected) {
        const info = characterStatsInfo[statSelected];
        statBreakdown = {
          ...info,
          description: showEquipmentStats ? statDescWep[statSelected] : statDescChar[statSelected],
          statInputs: [],
        };

        // TODO: List bonuses from upgrades, trinkets


        const baseSelected = sourceSelected?.[statSelected];
        const baseHovered = sourceHovered?.[statSelected] ?? baseSelected;

        const bonusUpgradeSelect = netBonus[statSelected];
        const bonusUpgradeHover = pendingNetBonus?.[statSelected] ?? bonusUpgradeSelect;

        const bonusTotalSelect = sum([
          bonusUpgradeSelect,
        ]);
        const bonusTotalHover = sum([
          bonusUpgradeHover,
        ]);

        const finalTotalSelect = sum([
          bonusTotalSelect,
          baseSelected,
        ]);
        const finalTotalHover = sum([
          bonusTotalHover,
          baseHovered,
        ]);

        statBreakdown.statInputs.push({
          image: '',
          name: 'Upgrade Bonus',
          operation: 'add',
          select: bonusUpgradeSelect,
          selectChange: (
            statSelected in (upgradeActive?.bonus ?? {}) ? StatHighlightType.Highlight :
            StatHighlightType.None
          ),
          hover: bonusUpgradeHover !== bonusUpgradeSelect ? bonusUpgradeHover : null,
          hoverChange: (
            bonusUpgradeHover < bonusUpgradeSelect ? StatHighlightType.Negative :
            bonusUpgradeHover > bonusUpgradeSelect ? StatHighlightType.Positive :
            StatHighlightType.None
          ),
        });

        statBreakdown.statInputs.push({
          image: '',
          name: 'Bonus Total',
          operation: 'total',
          select: bonusTotalSelect,
          selectChange: (
            statSelected in (upgradeActive?.bonus ?? {}) ? StatHighlightType.Highlight :
            StatHighlightType.None
          ),
          hover: bonusTotalHover !== bonusTotalSelect ? bonusTotalHover : null,
          hoverChange: (
            bonusTotalHover < bonusTotalSelect ? StatHighlightType.Negative :
            bonusTotalHover > bonusTotalSelect ? StatHighlightType.Positive :
            StatHighlightType.None
          ),
        });

        statBreakdown.statInputs.push({
          image: '',
          name: 'Character Base',
          operation: 'add',
          select: baseSelected,
          selectChange: StatHighlightType.None,
          hover: baseHovered !== baseSelected ? baseHovered : null,
          hoverChange: (
            baseHovered < baseSelected ? StatHighlightType.Negative :
            baseHovered > baseSelected ? StatHighlightType.Positive :
            StatHighlightType.None
          ),
        });

        statBreakdown.statInputs.push({
          image: '',
          name: 'Final Total',
          operation: 'total',
          select: finalTotalSelect,
          selectChange: StatHighlightType.None,
          hover: (
            (
              bonusTotalHover !== bonusTotalSelect ||
              baseHovered !== baseSelected
            )
            ? finalTotalHover : null
          ),
          hoverChange: (
            finalTotalHover < finalTotalSelect ? StatHighlightType.Negative :
            finalTotalHover > finalTotalSelect ? StatHighlightType.Positive :
            StatHighlightType.None
          ),
        });
      }
      

      return {
        ...state,
        stats,
        statsLeft,
        statsRight,
        statBreakdown,
      }
    })
  );

  update = (delta: DeepPartial<StatsState>) => {
    this._state = <StatsState>{
      ...this._state,
      ...delta,
    }
    this._state$.next(this._state);
  }
}