import { FC } from 'react';
import { MenuType } from 'src/data/game-data/menu-data';
import { MenuRoot, MenuScope, MenuTitle } from 'src/view/widgets/layout-menu';

export const PaneMissionModifiers: FC = () => {
  return (
    <MenuRoot>
      <MenuTitle>Modifiers</MenuTitle>
      <MenuScope
        name={MenuType.MissionModifiers}
        wrapY
      >
      </MenuScope>

    </MenuRoot>
  )
};