import { debounce } from 'lodash-es';
import { combineLatest, map } from 'rxjs';
import { calcEquipment } from 'src/common/equipment';
import { InputContext } from 'src/common/input';
import { delayFor } from 'src/common/utils/utils';
import { playerCharacterDatas } from 'src/data/game-data/character-data/player-data';
import { MenuType } from 'src/data/game-data/menu-data';
import { ServiceApp } from 'src/state/services/service-app';
import { ServiceGameMetadata } from 'src/state/services/service-game-metadata';
import { ServiceMenuStats } from 'src/state/services/service-menu-stats';
import { ServiceMenuUpgrades } from 'src/state/services/service-menu-upgrades';
import { ServiceScene } from 'src/state/services/service-scene';
import Container, { Service } from 'typedi';
import { ServiceMenu } from './service-menu';

const _app = Container.get(ServiceApp);
const _menu = Container.get(ServiceMenu);
const _menuStats = Container.get(ServiceMenuStats);
const _menuUprades = Container.get(ServiceMenuUpgrades);
const _gameMetadata = Container.get(ServiceGameMetadata);
const _scene = Container.get(ServiceScene);

@Service()
export class ServiceMenuMission {
  public $ = combineLatest([
    _gameMetadata.$,
    _menuUprades.$,
  ]).pipe(
    map(([
      gameMetadata,
      upgradeState,
    ]) => {
      const {
        stageSelected,
        playerSelected,
      } = gameMetadata;

      const {
        upgradePoints,
        pendingUpgradePoints,
      } = upgradeState;

      const characterSelected = playerCharacterDatas[playerSelected];
      const weapon = characterSelected?.weapon;
      const equipmentSelected = weapon && calcEquipment(weapon, 1);

      _menuStats.update({
        characterSelected,
        equipmentSelected,
        equipmentPending: null,
      });

      return {
        stageSelected,
        characterSelected,
        equipmentSelected,
        upgradePoints,
        pendingUpgradePoints,
      };
    })
  );

  public openMenu = (type: MenuType) => {
    const state = _menu._state;
    if (state.menus[0] === MenuType.MissionDetails) {
      state.menus[1] = type;
      state.focusedMenu = type;
      _menu._$.next(state);
    }
  }

  public startMission = debounce(async () => {
    const state = _menu._state;
    _menu.closeMenus(InputContext.Stage);
    // Wait for panes to close
    await delayFor(500);

    const gameMetadata = _gameMetadata.getMetadata();

    const stage = gameMetadata.stages[gameMetadata.stageSelected] 
    const sceneToLoad = stage?.scene;

    if (sceneToLoad) {
      const playerData = playerCharacterDatas[gameMetadata.playerSelected];
      _app.set({
        playerData,
      });

      _scene.load(sceneToLoad);
    }
  }, 500, { leading: true });
}