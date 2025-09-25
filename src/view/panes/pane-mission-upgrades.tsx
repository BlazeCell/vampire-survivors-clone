import { FC, useEffect } from 'react';
import styled from 'styled-components/macro';
import { SelectableScope } from 'src/view/widgets/selectable-scope';
import { MenuType } from 'src/data/game-data/menu-data';
import { use$ } from 'src/common/utils/react-rxjs-hook';
import { Selectable } from 'src/view/widgets/selectable';
import Container from 'typedi';
import { ServiceMenuUpgrades } from 'src/state/services/service-menu-upgrades';
import { Flex } from 'src/view/widgets/layout';
import { PipList } from 'src/view/widgets/pip-list';
import { MenuRoot, MenuTitle } from 'src/view/widgets/layout-menu';

const Block = styled(Selectable).attrs({
  selectionGap: 15,
  navWithOverlaps: true,
})/*scss*/`
& {
  &>.content {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: center;
    flex-shrink: 0;
    padding: 5px;
  }
}
`;

const Card = styled.div/*scss*/`
& {
  width: 110px;
  padding: 10px;
  background: #44f;
  border-radius: 6px;
}
`;

const Icon = styled.div/*scss*/`
& {
  width: 90px;
  height: 90px;
  background: red;
}
`;

const _menuUpgrades = Container.get(ServiceMenuUpgrades);
export const PaneMissionUpgrades: FC = () => {
  const {
    items,
    selectedItem,
    pendingItem,
  } = use$(_menuUpgrades.$) || {};

  useEffect(() => {
    _menuUpgrades.update({ isMenuActive: true });

    return () => {
      _menuUpgrades.update({ isMenuActive: false });
    };
  }, []);

  useEffect(() => {
    // Select the first item by default
    if (
      items &&
      !selectedItem
    ) {
      _menuUpgrades.update({ selectedItem: items[0] });
    }
  },
  [
    items,
    selectedItem,
  ]);

  return (
    <MenuRoot>
      <MenuTitle>Upgrades</MenuTitle>
      <SelectableScope
        name={MenuType.MissionUpgrades}
        isMenu
        wrapY
      >
        <Flex grid>
          {
            items?.map((item) => {
              let target: number = null;
              if (item.name === pendingItem?.name) {
                target = pendingItem.level;
              }

              return (
                <Block
                  key={`upgrade-block-${item.key}`}
                  isSelected={selectedItem?.key === item.key}
                  onHoverIn={() => _menuUpgrades.update({ hoveredItem: item })}
                  onHoverOut={() => _menuUpgrades.update({ hoveredItem: null })}
                  onSelect={() => _menuUpgrades.update({ selectedItem: item })}
                >
                  <Card>
                    <Icon />
                    <PipList
                      row
                      max={item.levels.length - 1} // ignores the empty index 0 level
                      val={item.level}
                      target={target}
                      margt={6}
                    />
                  </Card>
                </Block>
              );
            })
          }
        </Flex>
      </SelectableScope>
    </MenuRoot>
  );
}
