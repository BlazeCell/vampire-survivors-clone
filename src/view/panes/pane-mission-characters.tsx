import { FC } from 'react';
import { calcEquipment } from 'src/common/equipment';
import { use$ } from 'src/common/utils/react-rxjs-hook';
import { playerCharacterDatas } from 'src/data/game-data/character-data/player-data';
import { MenuType } from 'src/data/game-data/menu-data';
import { ServiceGameMetadata } from 'src/state/services/service-game-metadata';
import { ServiceMenuStats } from 'src/state/services/service-menu-stats';
import { Flex } from 'src/view/widgets/layout';
import { MenuRoot, MenuTitle } from 'src/view/widgets/layout-menu';
import { Selectable } from 'src/view/widgets/selectable';
import { SelectableScope } from 'src/view/widgets/selectable-scope';
import styled from 'styled-components/macro';
import Container from 'typedi';

const Block = styled(Selectable).attrs({
  selectionGap: 14,
  navWithOverlaps: true,
})/*scss*/`
& {
  width: 140px;
  height 140px;

  &>.content {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 1px;
    flex-shrink: 0;
  }
}
`;

const Icon = styled.div/*scss*/`
& {
  position: relative;
  width: 110px;
  height: 110px;
  background: cyan;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 140px;
    left: 55px;
    width: 110px;
    height: 110px;
    margin-top: -55px;
    margin-left: -55px;
    border-radius: 130px;
    background: #222;
  }

  &::after {
    content: '';
    position: absolute;
    top: 55px;
    left: 55px;
    width: 90px;
    height: 90px;
    margin-top: -45px;
    margin-left: -45px;
    border-radius: 130px;
    background: #222;
  }
}
`;

const _gameMetadata = Container.get(ServiceGameMetadata);
const _menuStats = Container.get(ServiceMenuStats);
export const PaneMissionCharacters: FC = () => {
  const gameMetadata = use$(_gameMetadata.$);

  const {
    playerSelected
  } = gameMetadata || {};

  const characterDatas = Object.values(playerCharacterDatas);

  return (
    <MenuRoot>
      <MenuTitle>Characters</MenuTitle>
      <SelectableScope
        name={MenuType.MissionCharacters}
        isMenu
        wrapY
      >
        <Flex grid>
          {
            characterDatas.map((characterData) => {
              const {
                name,
              } = characterData;
              return (
                <Block
                  key={name}
                  isSelected={name === playerSelected}
                  onSelect={() => {
                    _gameMetadata.update({
                      playerSelected: name,
                    });
                  }}
                  onHoverIn={() => {
                    const characterHovered = characterData;
                    const weapon = characterHovered.weapon;
                    const equipmentHovered = weapon && calcEquipment(weapon, 1);
                    _menuStats.update({
                      characterHovered,
                      equipmentHovered,
                    });
                  }}
                  onHoverOut={() => {
                    _menuStats.update({
                      characterHovered: null,
                      equipmentHovered: null,
                    });
                  }}
                >
                  <Icon />
                </Block>
              );
            })
          }
        </Flex>
      </SelectableScope>
    </MenuRoot>
  );
}