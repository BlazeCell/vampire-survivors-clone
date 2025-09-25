import { FC, Fragment } from 'react';
import { plusOrMinus } from 'src/common/utils/math-utils';
import { use$ } from 'src/common/utils/react-rxjs-hook';
import { hasValue } from 'src/common/utils/utils';
import { CharacterStatField, StatBreakdown, StatData } from 'src/data/game-data/character-data/character-data';
import { MenuType } from 'src/data/game-data/menu-data';
import { ServiceMenuStats } from 'src/state/services/service-menu-stats';
import { ServiceMenuUpgrades } from 'src/state/services/service-menu-upgrades';
import { Flex } from 'src/view/widgets/layout';
import { MenuRoot, MenuTitle } from 'src/view/widgets/layout-menu';
import { MeterInput } from 'src/view/widgets/meter-input';
import { Selectable } from 'src/view/widgets/selectable';
import { SelectableScope } from 'src/view/widgets/selectable-scope';
import { ToggleLabel } from 'src/view/widgets/toggle-label';
import styled from 'styled-components/macro';
import Container from 'typedi';

//
// StatsCol
//
const Col = styled.div/*scss*/`
& {
  width: 50%;
}
`;

const StatField = styled(Selectable).attrs({
  selectionGap: 5,
})/*scss*/`
& {
  margin: 1px;

  &>.content {
    display: grid;
    grid-template-columns: 24px 48px 40px 52px 12px 40px 52px; // 300 total (including gaps and padding)
    grid-gap: 4px;
    grid-template-rows: auto;
    justify-content: stretch;
    align-items: center;
    place-items: center;
    width: calc(100% - 6px);
    font-size: 20px;
    line-height: 20px;
    transform-origin: center left;
    padding: 0;
  }
}
`;

const StatIcon = styled.div/*scss*/`
& {
  background: red;
  width: 24px;
  height: 24px;
}
`;

const StatAbbrev = styled.div/*scss*/`
& {
  // grid-column: 1;
  justify-self: right;
  color: rgb(var(--color-white-1));
  font-weight: bold;
  font-size: 22px;
  line-height: 22px;
}
`;

const StatOldBase = styled.div/*scss*/`
& {
  // grid-column: 1;
  justify-self: right;
  color: rgb(var(--color-white-1));
}
`;

const StatOldTotal = styled.div/*scss*/`
& {
  // grid-column: 2;
  justify-self: start;
  color: rgb(var(--color-white-1));

  &.highlight {
    color: rgb(var(--color-magenta));
  }
}
`;

const StatSeparator = styled.div/*scss*/`
& {
  // grid-column: 3;
  justify-self: center;
  color: rgb(var(--color-white-1));
  font-weight: bold;

  &.highlight {
    color: rgb(var(--color-magenta));
  }
  &.positive {
    color: rgb(var(--color-green));
  }
  &.negative {
    color: rgb(var(--color-red));
  }
}
`;

const StatNewBase = styled.div/*scss*/`
& {
  // grid-column: 4;
  justify-self: right;
  color: rgb(var(--color-white-0));
  font-weight: bold;

  &.highlight {
    color: rgb(var(--color-magenta));
  }
  &.positive {
    color: rgb(var(--color-green));
  }
  &.negative {
    color: rgb(var(--color-red));
  }
}
`;

const StatNewTotal = styled.div/*scss*/`
& {
  // grid-column: 5;
  justify-self: start;
  color: rgb(var(--color-white-0));
  font-weight: bold;

  &.highlight {
    color: rgb(var(--color-magenta));
  }
  &.positive {
    color: rgb(var(--color-green));
  }
  &.negative {
    color: rgb(var(--color-red));
  }
}
`;

const StatsCol: FC<{
  stats: StatData[],
  statSelected: CharacterStatField,
}> = ({
  stats,
  statSelected,
}) => {
  return (
    <Col>
      {
        stats?.map(({
          name,
          abbrevName,
          selected,
          hovered,
        }) => (
          <StatField
            key={`stat-${name}`}
            isSelected={name === statSelected}
            onSelect={() => _menuStats.update({ statSelected: name })}
          >
            <StatIcon />
            <StatAbbrev>{abbrevName}</StatAbbrev>
            {
              !!selected &&
            <>
              <StatOldBase className={selected.baseChange}>{selected.base}</StatOldBase>
              <StatOldTotal className={selected.totalChange}>{selected.base !== selected.total ? `(${selected.total})` : ''}</StatOldTotal>
            </>
            }
            {
              !!hovered &&
              (
                !!hovered.baseChange ||
                !!hovered.totalChange
              ) &&
            <>
              <StatSeparator className={hovered.baseChange || hovered.totalChange}>&gt;</StatSeparator>
              <StatNewBase className={hovered.baseChange}>{hovered.base}</StatNewBase>
              <StatNewTotal className={hovered.totalChange}>{hovered.base !== hovered.total ? `(${hovered.total})` : ''}</StatNewTotal>
            </>
            }
          </StatField>
        ))
      }
    </Col>
  );
};

//
// StatDetails
//
const Details = styled.div/*scss*/`
& {
  padding: 0 16px;
  // Prevents scrollbar from showing
  padding-bottom: 2px;
}
`;

const DetailName = styled.div/*scss*/`
& {
  font-size: 36px;
  line-height: 36px;
  font-weight: 600;
  margin-bottom: 6px;
}
`;

const DetailDescription = styled.div/*scss*/`
& {
  font-size: 20px;
  line-height: 20px;
  margin-bottom: 6px;
}
`;

const DetailBreakdown = styled.div/*scss*/`
& {
  display: grid;
  grid-template-columns: repeat(8, min-content);
  gap: 10px;
  font-size: 22px;
  line-height: 22px;
  width: min-content;
  margin: auto;

  > * {
    white-space: nowrap;
  }
}
`;

const DetailIcon = styled.div/*scss*/`
& {
  background: red;
  width: 24px;
  height: 24px;
}
`;

const DetailSource = styled.div/*scss*/`
& {

}
`;

const DetailOperation = styled.div/*scss*/`
& {
  
}
`;

const DetailSelect = styled.div/*scss*/`
& {
  text-align: right;

  &.highlight {
    color: rgb(var(--color-magenta));
  }
  &.positive {
    color: rgb(var(--color-green));
  }
  &.negative {
    color: rgb(var(--color-red));
  }
}
`;

const DetailTransition = styled.div/*scss*/`
& {

}
`;

const DetailHover = styled.div/*scss*/`
& {
  text-align: right;

&.highlight {
  color: rgb(var(--color-magenta));
}
&.positive {
  color: rgb(var(--color-green));
}
&.negative {
  color: rgb(var(--color-red));
}
}
`;

const DetailTotalLine = styled.div/*scss*/`
& {
  grid-column: 1/-1;
  width: 100%;
  height: 3px;
  background: white;
}
`;

const DetailPadCell = styled.div/*scss*/`
& {
  width: 10px;
}
`;

const StatDetails: FC<{
  breakdown: StatBreakdown,
}> = ({
  breakdown,
}) => {
  const {
    displayName,
    description,
    statInputs,
  } = breakdown || {};

  return (
    <Details>
      <DetailName>{displayName}</DetailName>
      <DetailDescription dangerouslySetInnerHTML={{ __html: description }} />
      <DetailBreakdown>
        {
          statInputs?.map(statInput => (
            <Fragment key={`stat-input-${statInput.name}`}>
              {
                statInput.operation === 'total' &&
                <DetailTotalLine />
              }
              <DetailPadCell />
              <DetailIcon />
              <DetailSource>{statInput.name}</DetailSource>
              <DetailOperation>{statInput.operation === 'add' ? '+' : ''}</DetailOperation>
              <DetailSelect className={statInput.selectChange}>{statInput.select}</DetailSelect>
              <DetailTransition>{hasValue(statInput.hover) ? '>' : ''}</DetailTransition>
              <DetailHover className={statInput.hoverChange}>{statInput.hover}</DetailHover>
              <DetailPadCell />
            </Fragment>
          ))
        }
      </DetailBreakdown>
    </Details>
  )
}

//
// PaneStats
//
const UpgradeName = styled.div/*scss*/`
& {
  font-size: 32px;
  line-height: 32px;
}
`;

const UpgradeCost = styled(Flex).attrs({
  start: true,
})/*scss*/`
& {
  font-size: 28px;
  line-height: 28px;
  margin-left: 20px;
  
  & .positive {
    color: rgb(var(--color-green));
  }
  & .negative {
    color: rgb(var(--color-red));
  }
}
`;

const LabelBefore = styled.span/*scss*/`
& {
  color: rgb(var(--color-red));
}
`;

const LabelAfter = styled.span/*scss*/`
& {
  color: rgb(var(--color-green));
}
`;

const _menuStats = Container.get(ServiceMenuStats);
const _menuUpgrades = Container.get(ServiceMenuUpgrades);
export const PaneStats: FC = () => {
  const statState = use$(_menuStats.$);
  const {
    isMenuActive,
    pendingItem: pendingUpgrade,
    hoveredItem: hoveredUpgrade,
    selectedItem: selectedUpgrade,
  } = use$(_menuUpgrades.$) || {};
  const focusedUpgrade = (
    isMenuActive && (
      hoveredUpgrade ||
      selectedUpgrade
    )
  );

  const {
    showEquipmentStats,
    // showBreakdown,
    statSelected,
    characterSelected,
    characterHovered,
    equipmentSelected,
    equipmentHovered,
    equipmentPending,
    // stats,
    statsLeft,
    statsRight,
    statBreakdown,
  } = statState || {};

  const character = characterHovered ?? characterSelected;
  const equipment = equipmentHovered ?? equipmentPending ?? equipmentSelected;

  const category = (
    showEquipmentStats ?
      (
        equipment.config.isWeapon ?
          'Weapon' :
          'Trinket'
      ) :
      'Character'
  );

  const focusedCost = (focusedUpgrade && focusedUpgrade?.levels[focusedUpgrade.level].cost) || 0;
  const pendingCost = pendingUpgrade?.levels[pendingUpgrade.level].cost ?? focusedCost;
  const costDelta = pendingCost - focusedCost;

  const labelToggled = equipment?.config.name !== equipmentSelected?.config.name ? (
    <>
      {
        !!equipmentSelected?.config.name &&
        <LabelBefore>{equipmentSelected.config.name} | </LabelBefore>
      }
      <LabelAfter>{equipment.config.name}</LabelAfter>
    </>
  ) : equipment?.config.name;

  return (
    <MenuRoot>
      <MenuTitle>{category} Stats</MenuTitle>
      <SelectableScope
        name={MenuType.StatBlock}
        isMenu
        wrapY
      >
        {
          !focusedUpgrade &&
          <ToggleLabel
            toggled={showEquipmentStats}
            labelUntoggled={character?.name}
            labelToggled={labelToggled}
            onSelect={() => _menuStats.update({ showEquipmentStats: !showEquipmentStats })}
          />
        }
        {
          !!focusedUpgrade &&
          <MeterInput
            name={`upgrade-${focusedUpgrade.name}`}
            max={focusedUpgrade.levels.length - 1}
            val={focusedUpgrade.level}
            contentSize={60}
            target={pendingUpgrade?.level ?? focusedUpgrade.level}
            onTarget={level => _menuUpgrades.pendUpgradeLevel(selectedUpgrade, level)}
            onSet={level => _menuUpgrades.setUpgradeLevel(selectedUpgrade, level)}
          >
            <UpgradeName>{focusedUpgrade.name}</UpgradeName>
            <UpgradeCost>
              <span>${focusedCost.toLocaleString()}</span>
              {
                !!pendingUpgrade &&
                !!costDelta &&
                <span
                  className={pendingCost > focusedCost ? 'negative' : 'positive'}
                >&nbsp;{`${plusOrMinus(costDelta)} $${costDelta.toLocaleString().replace('-', '')}`}</span>
              }
            </UpgradeCost>
          </MeterInput>
        }
        <div className="flex">
          <StatsCol stats={statsLeft} statSelected={statSelected} />
          <StatsCol stats={statsRight} statSelected={statSelected} />
        </div>
        <StatDetails breakdown={statBreakdown} />
      </SelectableScope>
    </MenuRoot>
  );
};