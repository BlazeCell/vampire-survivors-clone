import { FC } from 'react';
import { use$ } from 'src/common/utils/react-rxjs-hook';
import { MenuType } from 'src/data/game-data/menu-data';
import { ServiceDev } from 'src/state/services/service-dev';
import { MenuButtonCentered, MenuLabelSub, MenuRoot, MenuTitle } from 'src/view/widgets/layout-menu';
import { SelectableScope } from 'src/view/widgets/selectable-scope';
import { ToggleCheck } from 'src/view/widgets/toggle-check';
import styled from 'styled-components';
import Container from 'typedi';

const Group = styled.div/*scss*/`
& {
  padding-bottom: 20px;
}
`;

const _dev = Container.get(ServiceDev);
export const PaneOptionsDev: FC = () => {
  const {
    saveStagePosition,
    saveStageLevels,
    saveStageKills,
    saveStageTime,
  } = use$(_dev.$) ?? {};

  const saveStageAll = (
    saveStagePosition &&
    saveStageLevels &&
    saveStageKills &&
    saveStageTime
  );

  return (
    <MenuRoot>
      <MenuTitle>Dev</MenuTitle>
      <SelectableScope
        name={MenuType.OptionsDev}
        isMenu
        wrapY
        className="gap-12"
      >
        <Group>
          <MenuLabelSub>Stage Persist</MenuLabelSub>
          <ToggleCheck
            toggled={saveStageAll}
            onSelect={() => _dev.update({
              saveStagePosition: !saveStageAll,
              saveStageLevels: !saveStageAll,
              saveStageKills: !saveStageAll,
              saveStageTime: !saveStageAll,
            })}
          >All</ToggleCheck>
          <ToggleCheck
            toggled={saveStagePosition}
            onSelect={() => _dev.update({
              saveStagePosition: !saveStagePosition,
            })}
          >Position</ToggleCheck>
          <ToggleCheck
            toggled={saveStageLevels}
            onSelect={() => _dev.update({
              saveStageLevels: !saveStageLevels,
            })}
          >Levels</ToggleCheck>
          <ToggleCheck
            toggled={saveStageKills}
            onSelect={() => _dev.update({
              saveStageKills: !saveStageKills,
            })}
          >Kills</ToggleCheck>
          <ToggleCheck
            toggled={saveStageTime}
            onSelect={() => _dev.update({
              saveStageTime: !saveStageTime,
            })}
          >Time</ToggleCheck>
        </Group>
        <Group>
          <MenuLabelSub>Override Spawns</MenuLabelSub>
          <MenuButtonCentered
            confirm
            navWithOverlaps
            onSelect={() => _dev.overrideSpawnCount(null)}
          >Clear Override</MenuButtonCentered>
          <MenuButtonCentered
            confirm
            navWithOverlaps
            onSelect={() => _dev.overrideSpawnCount(0)}
          >0</MenuButtonCentered>
          <MenuButtonCentered
            confirm
            navWithOverlaps
            onSelect={() => _dev.overrideSpawnCount(10)}
          >10</MenuButtonCentered>
          <MenuButtonCentered
            confirm
            navWithOverlaps
            onSelect={() => _dev.overrideSpawnCount(100)}
          >100</MenuButtonCentered>
          <MenuButtonCentered
            confirm
            navWithOverlaps
            onSelect={() => _dev.overrideSpawnCount(200)}
          >200</MenuButtonCentered>
          <MenuButtonCentered
            confirm
            navWithOverlaps
            onSelect={() => _dev.overrideSpawnCount(300)}
          >300</MenuButtonCentered>
          <MenuButtonCentered
            confirm
            navWithOverlaps
            onSelect={() => _dev.overrideSpawnCount(400)}
          >400</MenuButtonCentered>
          <MenuButtonCentered
            confirm
            navWithOverlaps
            onSelect={() => _dev.overrideSpawnCount(500)}
          >500</MenuButtonCentered>
          <MenuButtonCentered
            confirm
            navWithOverlaps
            onSelect={() => _dev.overrideSpawnCount(1000)}
          >1000</MenuButtonCentered>
          <MenuButtonCentered
            confirm
            navWithOverlaps
            onSelect={() => _dev.overrideSpawnCount(2000)}
          >2000</MenuButtonCentered>
          <MenuButtonCentered
            confirm
            navWithOverlaps
            onSelect={() => _dev.overrideSpawnCount(3000)}
          >3000</MenuButtonCentered>
          <MenuButtonCentered
            confirm
            navWithOverlaps
            onSelect={() => _dev.overrideSpawnCount(4000)}
          >4000</MenuButtonCentered>
          <MenuButtonCentered
            confirm
            navWithOverlaps
            onSelect={() => _dev.overrideSpawnCount(5000)}
          >5000</MenuButtonCentered>
        </Group>
        <Group>
          <MenuLabelSub>Stage Reset</MenuLabelSub>
          <MenuButtonCentered
            confirm
            navWithOverlaps
            onSelect={() => _dev.clearRecords()}
          >Hard Clear Dev Records</MenuButtonCentered>
          <MenuLabelSub>[TODO...]</MenuLabelSub>
        </Group>
      </SelectableScope>
    </MenuRoot>
  );
}