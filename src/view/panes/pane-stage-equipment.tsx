import { FC, useState } from 'react';
import { ItemData } from 'src/common/equipment';
import { use$ } from 'src/common/utils/react-rxjs-hook';
import { MenuType } from 'src/data/game-data/menu-data';
import { ServiceMenuStats } from 'src/state/services/service-menu-stats';
import { ServicePlayer } from 'src/state/services/service-player';
import { Flex } from 'src/view/widgets/layout';
import { MenuButton20, MenuRoot, MenuScope } from 'src/view/widgets/layout-menu';
import { NavButton } from 'src/view/widgets/nav-button';
import { PipList } from 'src/view/widgets/pip-list';
import { ToggleLabel } from 'src/view/widgets/toggle-label';
import styled from 'styled-components/macro';
import Container from 'typedi';

const Card = styled(Flex).attrs({
  row: true,
})<{
  disabled?: boolean,
}>/*scss*/`
& {
  height: 120px;
  padding: 10px;
  background: ${p => !p.disabled ? '#44f' : 'transparent'};
  border-radius: 6px;
  font-size: ${p => !p.disabled ? '20px' : '32px'};
  font-weight: ${p => !p.disabled ? '400' : '600'};
  color: rgb(var( ${p => !p.disabled ? '--color-white-1' : '--color-white-2'}));
}
`;

const Icon = styled.div/*scss*/`
& {
  width: 100px;
  height: 100px;
  background: red;
  flex-shrink: 0;
}
`;


const _menuStats = Container.get(ServiceMenuStats);
const _player = Container.get(ServicePlayer);
export const PaneStageEquipment: FC = () => {
  const [showTrinkets, setShowTrinkets] = useState(false);
  
  const {
    equipmentSelected,
    equipmentHovered,
    equipmentPending,
  } = use$(_menuStats.$) ?? {};
  const loadout = use$(_player.loadout$);

  const itemSlots: ItemData[] = [];
  if (loadout) {
    if (showTrinkets) {
      itemSlots.push(...loadout.trinkets);
    }
    else {
      itemSlots.push(...loadout.weapons);
    }
  }
  for (let index = itemSlots.length; index < 6; ++index) {
    itemSlots.push(null);
  }

  const itemPending = equipmentHovered ?? equipmentPending;

  return (
    <MenuRoot>
      <MenuScope
        name={MenuType.StageEquipment}
        wrapY
        gap={10}
      >
        <Flex>
          <NavButton
            back
            label="Menu"
          />
          <ToggleLabel
            toggled={showTrinkets}
            labelUntoggled="Weapons"
            labelToggled="Trinkets"
            onSelect={() => setShowTrinkets(!showTrinkets)}
          />
          <NavButton
            fore
            label="Stats"
          />
        </Flex>
        {
          itemSlots.map((item, index) => {
            if (item) {
              let target: number = null;
              if (item.config.name === itemPending?.config.name) {
                target = itemPending.stats.level;
              }
              return (
                <MenuButton20
                  key={`equip-block-${index}`}
                  isSelected={item.config.name === equipmentSelected?.config.name}
                  onSelect={() => {
                    _menuStats.update({
                      equipmentSelected: item,
                      equipmentPending: null,
                      showEquipmentStats: true,
                    });
                  }}
                >
                  <Card>
                    <Icon />
                    <PipList
                      col
                      reverse
                      max={item.config.levels.length}
                      val={item.stats.level}
                      target={target}
                      pipSize={14}
                      padl={6}
                      padr={10}
                    />
                    <div>
                      <div>{item.config.name}</div>
                      <div>{item.config.description}</div>
                    </div>
                  </Card>
                </MenuButton20>
              )
            }
            else {
              return (
                <MenuButton20
                  key={`equip-block-${index}`}
                  disabled
                >
                  <Card disabled>
                    <Flex fill-w center>
                      <div>Empty</div>
                    </Flex>
                  </Card>
                </MenuButton20>
              );
            }
          })
        }
      </MenuScope>
    </MenuRoot>
  );
}
