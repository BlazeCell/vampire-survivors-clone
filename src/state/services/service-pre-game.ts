import { InputContext } from 'src/common/input';
import { GameScene } from 'src/common/rendering/game-scene';
import { MenuType } from 'src/data/game-data/menu-data';
import { SceneBlank } from 'src/view/scenes/scene-blank';
import { ServiceApp } from 'src/state/services/service-app';
import { ServiceMenu } from 'src/state/services/service-menu';
import { ServiceScene } from 'src/state/services/service-scene';
import Container, { Service } from 'typedi';

const _app = Container.get(ServiceApp);
const _menu = Container.get(ServiceMenu);
const _scene = Container.get(ServiceScene);

@Service()
export class ServicePreGame {
  constructor() {
    window.requestAnimationFrame(() => {
      _app.contexts$[InputContext.PreGame].subscribe(({ state, input }) => {
        if (input.isAnyActiveStart()) {
          if (this.nextScenes.length) {
            const scene = this.nextScenes.shift()();
            _scene.load(scene);
          }
          else {
            _menu.openMenuSet(MenuType.Main);
          }
        }
      });
    });
  }

  isGameStart = false;
  nextScenes: (() => GameScene)[] = [];

  load = () => {
    if (this.isGameStart) {
      this.nextScenes = [
        // Queue any pregrame credits + title screen
        () => new SceneBlank(),
      ];
      this.isGameStart = false;
    }
    else {
      this.nextScenes = [
        // Queue title screen
        () => new SceneBlank(),
      ];
    }

    if (this.nextScenes.length) {
      const scene = this.nextScenes.shift()();
      _scene.load(scene);
    }
  }
}