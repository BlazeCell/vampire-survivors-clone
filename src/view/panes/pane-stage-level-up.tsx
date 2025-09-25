import { isEqual } from 'lodash-es';
import { FC } from 'react';
import { use$ } from 'src/common/utils/react-rxjs-hook';
import { MenuType } from 'src/data/game-data/menu-data';
import { ServiceMenuStats } from 'src/state/services/service-menu-stats';
import { ServicePlayer } from 'src/state/services/service-player';
import { Flex } from 'src/view/widgets/layout';
import { MenuButton20, MenuRoot, MenuScope, MenuTitle } from 'src/view/widgets/layout-menu';
import { PipList } from 'src/view/widgets/pip-list';
import styled from 'styled-components/macro';
import Container from 'typedi';

const Card = styled(Flex).attrs({
  row: true,
})<{
  disabled?: boolean,
}>/*scss*/`
& {
  position: relative;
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

const MenuButtonLevelUp = styled(MenuButton20)/*scss*/`
& {
  .confirm-label {
    font-size: 40px;
    line-height: 40px;
  }
}
`;

const _menuStats = Container.get(ServiceMenuStats);
const _player = Container.get(ServicePlayer);
export const PaneStageLevelUp: FC = () => {
  const { equipmentPending } = use$(_menuStats.$) || {};
  const acquiredEquipment = use$(_player.acquiredEquipment$) ?? [];
  const levelPool = use$(_player.levelPool$) || [];

  const itemSlots = [
    ...levelPool,
  ];
  for (let index = itemSlots.length; index < 4; ++index) {
    itemSlots.push(null);
  }

  // const indexPending = itemSlots.filter(x => !!x).findIndex(x => isEqual(x, equipmentPending));

  return (
    <MenuRoot>
      <MenuTitle>Level Up</MenuTitle>
      <MenuScope
        name={MenuType.StageLevelUp}
        wrapY
        gap={80}
      >
        {
          itemSlots.map((item, index) => {
            if (item) {
              const isPending = isEqual(item, equipmentPending);

              return (
                <MenuButtonLevelUp
                  key={`level-up-block-${index}`}
                  confirm
                  isSelected={isPending}
                  onPendingSelect={() => {
                    const equipmentSelected = acquiredEquipment.find(x => x.config.name === item.config.name);
                    _menuStats.update({
                      equipmentSelected,
                      equipmentPending: item,
                      showEquipmentStats: true,
                    });
                  }}
                  onSelect={() => {
                    _player.applyLevelUp(item);
                    _menuStats.update({
                      equipmentSelected: item,
                      equipmentPending: null,
                      showEquipmentStats: true,
                    });
                  }}
                  onHoverIn={() => {
                    _menuStats.update({
                      equipmentHovered: item,
                      showEquipmentStats: true,
                    });
                  }}
                  onHoverOut={() => {
                    _menuStats.update({
                      equipmentHovered: null,
                    });
                  }}
                >
                  <Card>
                    <Icon />
                    <PipList
                      col
                      reverse
                      max={item.config.levels.length}
                      val={item.stats.level - 1}
                      target={item.stats.level}
                      pipSize={14}
                      padl={6}
                      padr={10}
                    />
                    <div>
                      <div>{item.config.name}</div>
                      <div>{item.config.description}</div>
                    </div>
                  </Card>
                </MenuButtonLevelUp>
              )
            }
            else {
              return (
                <MenuButtonLevelUp
                  key={`level-up-block-${index}`}
                  disabled
                >
                  <Card disabled>
                    <Flex fill-w center>
                      <div>Empty</div>
                    </Flex>
                  </Card>
                </MenuButtonLevelUp>
              );
            }
          })
        }
      </MenuScope>
    </MenuRoot>
  );
}
