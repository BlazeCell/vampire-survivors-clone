import { FC } from 'react';
import styled from 'styled-components/macro';
import { SelectableScope } from 'src/view/widgets/selectable-scope';
import { Selectable } from 'src/view/widgets/selectable';
import { MenuType } from 'src/data/game-data/menu-data';
import Container from 'typedi';
import { ServiceMenu } from 'src/state/services/service-menu';
import { ServiceGameMetadata } from 'src/state/services/service-game-metadata';
import { use$ } from 'src/common/utils/react-rxjs-hook';
import { stageData } from 'src/data/game-data/stage-data';
import { MenuRoot, MenuTitle } from 'src/view/widgets/layout-menu';

const LocationMap = styled(SelectableScope)/*scss*/`
& {
  position: relative;
  width: 600px;
  height: 600px;
  flex-grow: 0;
  background: rgba(var(--color-green),0.8);
}
`;
LocationMap.displayName = 'SelectableScope_LocationMap';

const LocationNode = styled(Selectable).attrs({
  selectionGap: 15,
})<{
  $left: number,
  $top: number,
}>/*scss*/`
& {
  position: absolute;
  left: ${props => props.$left}px;
  top: ${props => props.$top}px;
  width: 90px;
  height: 90px;
  margin-top: -45px;
  margin-left: -45px;

  &>.content {
    border-radius: 50%;
    background: magenta;
    padding: 0;
  }
}
`;

const _menu = Container.get(ServiceMenu);
const _gameMetadata = Container.get(ServiceGameMetadata);
export const PaneMissionLocations: FC = () => {
  const gameMetadata = use$(_gameMetadata.$);

  const stageMetadataEntries = gameMetadata?.stages && Object.entries(gameMetadata.stages);

  return (
    <MenuRoot>
      <MenuTitle>Locations</MenuTitle>
      <LocationMap
        name={MenuType.MissionLocations}
        isMenu
      >
        {
          stageMetadataEntries?.map(([name, metadata]) => {
            const data = stageData[name];

            return (
              <LocationNode
                key={name}
                $left={data.mapPos.x}
                $top={data.mapPos.y}
                isSelected={name === gameMetadata.stageSelected}
                navWithOverlaps
                onSelect={() => {
                  _gameMetadata.update({
                    stageSelected: name,
                  });
                  _menu.test(name);
                }}
              />
            );
          })
        }
      </LocationMap>
    </MenuRoot>
  );
}