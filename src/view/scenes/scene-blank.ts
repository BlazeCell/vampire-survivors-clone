import { recyclerGameObjects } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { GameScene } from 'src/common/rendering/game-scene';
import { ServiceScene } from 'src/state/services/service-scene';
import {
  OrthographicCamera,
  Scene,
  WebGLRenderer
} from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';
import Container from 'typedi';

const _scene = Container.get(ServiceScene);
export class SceneBlank implements GameScene {
  scene = new Scene();
  camera = new OrthographicCamera();
  composer: EffectComposer = null;

  public async load(renderer: WebGLRenderer, state: GameState) {
    this.composer = new EffectComposer(renderer);
    const passRender = new RenderPass(this.scene, this.camera);
    this.composer.addPass(passRender);

    state.activeScene = this;

    _scene.toggleEntryActive(true);
  }

  public async unload(state: GameState) {
    recyclerGameObjects.reclaimAll(state);

    _scene.toggleEntryActive(false);

    this.composer.passes.forEach(pass => pass.dispose());
    this.composer.renderer.dispose();
    this.composer.dispose();
    this.composer = null;
  }

  public async reload(state: GameState) {
  }

  public async render(state: GameState) {
    this.composer.render(state.deltaTime);
  }
}
