import { FC } from 'react';
import { MenuType } from 'src/data/game-data/menu-data';
import { ServiceMenu } from 'src/state/services/service-menu';
import { Flex } from 'src/view/widgets/layout';
import { MenuButton30, MenuIcon, MenuLabelPrime, MenuRoot, MenuScope, MenuTitle } from 'src/view/widgets/layout-menu';
import Container from 'typedi';

let lastMenu: MenuType = MenuType.OptionsAccessibility;

const _menu = Container.get(ServiceMenu);
export const PaneOptionsMenu: FC = () => {
  return (
    <MenuRoot>
      <MenuTitle>Options</MenuTitle>
      <MenuScope
        name={MenuType.OptionsRoot}
      >
        <MenuButton30
          onSelect={() => {
            lastMenu = MenuType.OptionsAccessibility;
            _menu.closeMenus();
          }}
        >
          <Flex center start>
            <MenuIcon />
            <MenuLabelPrime>Accessibility</MenuLabelPrime>
          </Flex>
        </MenuButton30>
        <MenuButton30
          onSelect={() => {
            lastMenu = MenuType.OptionsGraphics;
            _menu.closeMenus();
          }}
        >
          <Flex center start>
            <MenuIcon />
            <MenuLabelPrime>Graphics</MenuLabelPrime>
          </Flex>
        </MenuButton30>
        <MenuButton30
          onSelect={() => {
            lastMenu = MenuType.OptionsAudio;
            _menu.closeMenus();
          }}
        >
          <Flex center start>
            <MenuIcon />
            <MenuLabelPrime>Audio</MenuLabelPrime>
          </Flex>
        </MenuButton30>
        <MenuButton30
          onSelect={() => {
            lastMenu = MenuType.OptionsControls;
            _menu.closeMenus();
          }}
        >
          <Flex center start>
            <MenuIcon />
            <MenuLabelPrime>Controls</MenuLabelPrime>
          </Flex>
        </MenuButton30>
        <MenuButton30
          onSelect={() => {
            lastMenu = MenuType.OptionsData;
            _menu.closeMenus();
          }}
        >
          <Flex center start>
            <MenuIcon />
            <MenuLabelPrime>Data</MenuLabelPrime>
          </Flex>
        </MenuButton30>
        <MenuButton30
          onSelect={() => {
            lastMenu = MenuType.OptionsDev;
            _menu.closeMenus();
          }}
        >
          <Flex center start>
            <MenuIcon />
            <MenuLabelPrime>Dev</MenuLabelPrime>
          </Flex>
        </MenuButton30>
      </MenuScope>
    </MenuRoot>
  );
}