import { FC } from 'react';
import { MenuType } from 'src/data/game-data/menu-data';
import { ServiceMenu } from 'src/state/services/service-menu';
import { Flex } from 'src/view/widgets/layout';
import { MenuButton30, MenuIcon, MenuLabelPrime, MenuRoot, MenuScope } from 'src/view/widgets/layout-menu';
import Container from 'typedi';

let lastMenu: MenuType = MenuType.MissionDetails;

const _menu = Container.get(ServiceMenu);
export const PaneMainMenu: FC = () => {
  return (
    <MenuRoot>
      <MenuScope
        name={MenuType.Main}
      >
        <MenuButton30
          name={MenuType.MissionDetails}
          isSelected={lastMenu === MenuType.MissionDetails}
          onSelect={() => {
            lastMenu = MenuType.MissionDetails;
            _menu.openMenuSet(lastMenu);
          }}
        >
          <Flex center start>
            <MenuIcon />
            <MenuLabelPrime>Start Mission</MenuLabelPrime>
          </Flex>
        </MenuButton30>
        <MenuButton30
          name={MenuType.Logs}
          isSelected={lastMenu === MenuType.Logs}
          onSelect={() => {
            lastMenu = MenuType.Logs;
          }}
        >
          <Flex center start>
            <MenuIcon />
            <MenuLabelPrime>Mission Logs</MenuLabelPrime>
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
          name="Exit"
          onSelect={() => window.location.reload()}
        >
          <Flex center start>
            <MenuIcon />
            <MenuLabelPrime>Exit Game</MenuLabelPrime>
          </Flex>
        </MenuButton30>
      </MenuScope>
    </MenuRoot>
  );
}