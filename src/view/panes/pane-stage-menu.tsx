import { FC } from 'react';
import { MenuType } from 'src/data/game-data/menu-data';
import { ServiceMenu } from 'src/state/services/service-menu';
import { ServiceStage } from 'src/state/services/service-stage';
import { Flex } from 'src/view/widgets/layout';
import { MenuButton30, MenuIcon, MenuLabelPrime, MenuRoot, MenuScope } from 'src/view/widgets/layout-menu';
import Container from 'typedi';

let lastMenu: MenuType = MenuType.Resume;

const _menu = Container.get(ServiceMenu);
const _stage = Container.get(ServiceStage);
export const PaneStageMenu: FC = () => {
  return (
    <MenuRoot>
      <MenuScope
        name={MenuType.StageRoot}
      >
        <MenuButton30
          onSelect={() => {
            lastMenu = MenuType.Resume;
            _menu.closeMenus();
          }}
        >
          <Flex center start>
            <MenuIcon />
            <MenuLabelPrime>Resume</MenuLabelPrime>
          </Flex>
        </MenuButton30>
        <MenuButton30
          onSelect={() => {
            lastMenu = MenuType.StageEquipment;
            _menu.closeMenus();
          }}
        >
          <Flex center start>
            <MenuIcon />
            <MenuLabelPrime>Equipment</MenuLabelPrime>
          </Flex>
        </MenuButton30>
        <MenuButton30
          onSelect={() => {
            lastMenu = MenuType.StageMap;
            _menu.closeMenus();
          }}
        >
          <Flex center start>
            <MenuIcon />
            <MenuLabelPrime>Map</MenuLabelPrime>
          </Flex>
        </MenuButton30>
        <MenuButton30
          name={MenuType.OptionsRoot}
          isSelected={lastMenu === MenuType.OptionsRoot}
          onSelect={() => {
            lastMenu = MenuType.OptionsRoot;
            _menu.openMenuSet(lastMenu);
          }}
        >
          <Flex center start>
            <MenuIcon />
            <MenuLabelPrime>Options</MenuLabelPrime>
          </Flex>
        </MenuButton30>
        <MenuButton30
          onSelect={() => {
            _stage.abandon();
          }}
        >
          <Flex center start>
            <MenuIcon />
            <MenuLabelPrime>Abandon Mission</MenuLabelPrime>
          </Flex>
        </MenuButton30>
      </MenuScope>
    </MenuRoot>
  );
}