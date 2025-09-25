import { GameState } from 'src/common/game/game-state';
import { Object3D } from 'three';
import { GameObject, PrefabNode, recyclerGameObjects } from '../game/game-object';
import { Recycler } from './recycler';

export class PrefabRecycler implements Recycler<GameObject> {
  counter = 0;

  constructor(
    protected prefab: PrefabNode = {},
  ) {
  }

  compose = (source: Object3D, state: GameState) => {
    const object = recyclerGameObjects.compose(source, state, this.prefab);
    return object;
  }
  reclaim = (instance: GameObject, state: GameState) => {
    recyclerGameObjects.reclaim(instance, state);
  }
}
