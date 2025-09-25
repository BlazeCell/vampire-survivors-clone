import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';
import { GameState } from 'src/common/game/game-state';
import { Camera, Scene, WebGLRenderer } from 'three';

export interface GameScene {
  load: (renderer: WebGLRenderer, state: GameState) => Promise<void>,
  unload: (state: GameState) => Promise<void>,
  reload: (state: GameState) => Promise<void>,
  render: (state: GameState) => Promise<void>,
  camera: Camera,
  composer: EffectComposer,
}
