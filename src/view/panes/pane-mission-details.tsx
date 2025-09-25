import { FC, useState } from 'react';
import { use$ } from 'src/common/utils/react-rxjs-hook';
import { MenuType } from 'src/data/game-data/menu-data';
import { ServiceMenuMission } from 'src/state/services/service-menu-mission';
import { Flex } from 'src/view/widgets/layout';
import { MenuButton20, MenuIcon, MenuLabelPrime, MenuLabelSub, MenuRoot, MenuScope, MenuTitle } from 'src/view/widgets/layout-menu';
import Container from 'typedi';

const _menuMission = Container.get(ServiceMenuMission);
export const PaneMissionDetails: FC = () => {
  const [menuSelected, setMenuSelected] = useState<MenuType>(MenuType.MissionLocations);

  const mission = use$(_menuMission.$);
  const {
    stageSelected,
    characterSelected,
    equipmentSelected,
    upgradePoints,
    pendingUpgradePoints,
  } = mission || {};

  return (
    <MenuRoot>
      <MenuTitle>Mission Details</MenuTitle>
      <MenuScope
        name={MenuType.MissionDetails}
      >
        <MenuButton20
          name="start"
          onSelect={() => {
            _menuMission.startMission();
          }}
        >
          <MenuLabelPrime>Launch Mission</MenuLabelPrime>
        </MenuButton20>
        <MenuButton20
          name={MenuType.MissionLocations}
          isSelected={menuSelected === MenuType.MissionLocations}
          onSelect={() => {
            setMenuSelected(MenuType.MissionLocations);
            _menuMission.openMenu(MenuType.MissionLocations);
          }}
        >
          <MenuLabelPrime>Location</MenuLabelPrime>
          <Flex center start>
            <MenuIcon />
            <MenuLabelSub>{stageSelected}</MenuLabelSub>
          </Flex>
        </MenuButton20>
        <MenuButton20
          name={MenuType.MissionCharacters}
          isSelected={menuSelected === MenuType.MissionCharacters}
          onSelect={() => {
            setMenuSelected(MenuType.MissionCharacters);
            _menuMission.openMenu(MenuType.MissionCharacters);
          }}
        >
          <MenuLabelPrime>Character</MenuLabelPrime>
          <Flex center start>
            <MenuIcon />
            <MenuLabelSub>{characterSelected?.name}</MenuLabelSub>
          </Flex>
          <Flex center start>
            <MenuIcon />
            <MenuLabelSub>{equipmentSelected?.config.name}</MenuLabelSub>
          </Flex>
        </MenuButton20>
        <MenuButton20
          name={MenuType.MissionUpgrades}
          isSelected={menuSelected === MenuType.MissionUpgrades}
          onSelect={() => {
            setMenuSelected(MenuType.MissionUpgrades);
            _menuMission.openMenu(MenuType.MissionUpgrades);
          }}
        >
          <MenuLabelPrime>Upgrades</MenuLabelPrime>
          <Flex center start>
            <MenuIcon />
            <MenuLabelSub>
              <span>{upgradePoints?.toLocaleString()}</span>
              {
                pendingUpgradePoints !== upgradePoints &&
                <>
                  <span>&nbsp;&gt;&nbsp;</span>
                  <span
                    className={pendingUpgradePoints < upgradePoints ? 'negative' : 'positive'}
                  >{pendingUpgradePoints.toLocaleString()}</span>
                </>
              }
            </MenuLabelSub>
          </Flex>
        </MenuButton20>
        <MenuButton20
          name={MenuType.MissionModifiers}
          isSelected={menuSelected === MenuType.MissionModifiers}
          onSelect={() => {
            setMenuSelected(MenuType.MissionModifiers);
            _menuMission.openMenu(MenuType.MissionModifiers);
          }}
        >
          <MenuLabelPrime>Modifiers</MenuLabelPrime>
          <Flex center start>
            <MenuIcon />
            <MenuLabelSub>[Modifier Name]</MenuLabelSub>
          </Flex>
        </MenuButton20>
      </MenuScope>
    </MenuRoot>
  );
}