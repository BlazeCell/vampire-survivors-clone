import { FC, ReactNode } from 'react';
import { use$ } from 'src/common/utils/react-rxjs-hook';
import { Dict } from 'src/common/utils/ts-utils';
import { MenuType } from 'src/data/game-data/menu-data';
import { ServiceMenu } from 'src/state/services/service-menu';
import { PanesProjector } from 'src/view/containers/panes-projector';
import { PaneMainMenu } from 'src/view/panes/pane-main-menu';
import { PaneMissionCharacters } from 'src/view/panes/pane-mission-characters';
import { PaneMissionDetails } from 'src/view/panes/pane-mission-details';
import { PaneMissionLocations } from 'src/view/panes/pane-mission-locations';
import { PaneMissionModifiers } from 'src/view/panes/pane-mission-modifiers';
import { PaneMissionUpgrades } from 'src/view/panes/pane-mission-upgrades';
import { PaneOptionsDev } from 'src/view/panes/pane-options-dev';
import { PaneOptionsMenu } from 'src/view/panes/pane-options-menu';
import { PaneStageEquipment } from 'src/view/panes/pane-stage-equipment';
import { PaneStageLevelUp } from 'src/view/panes/pane-stage-level-up';
import { PaneStageMenu } from 'src/view/panes/pane-stage-menu';
import { PaneStats } from 'src/view/panes/pane-stats';
import Container from 'typedi';

const MapMenu: Dict<ReactNode> = {
  [MenuType.Main]: <PaneMainMenu />,
  [MenuType.MissionDetails]: <PaneMissionDetails />,
  [MenuType.MissionLocations]: <PaneMissionLocations />,
  [MenuType.MissionCharacters]: <PaneMissionCharacters />,
  [MenuType.MissionUpgrades]: <PaneMissionUpgrades />,
  [MenuType.MissionModifiers]: <PaneMissionModifiers />,
  [MenuType.StageRoot]: <PaneStageMenu />,
  [MenuType.StageEquipment]: <PaneStageEquipment />,
  [MenuType.StageLevelUp]: <PaneStageLevelUp />,
  [MenuType.OptionsRoot]: <PaneOptionsMenu />,
  [MenuType.OptionsDev]: <PaneOptionsDev />,
  [MenuType.StatBlock]: <PaneStats />,
};

const _menu = Container.get(ServiceMenu);
export const Menu: FC = () => {
  const menu = use$(_menu.$);

  return !!menu && (
    <PanesProjector
      left={MapMenu[menu.menus[0]]}
      center={MapMenu[menu.menus[1]]}
      right={MapMenu[menu.menus[2]]}
      focusLeft={!!menu.menus[0] && menu.menus[0] === menu.focusedMenu}
      focusCenter={!!menu.menus[1] && menu.menus[1] === menu.focusedMenu}
      focusRight={!!menu.menus[2] && menu.menus[2] === menu.focusedMenu}
    />
  );
}