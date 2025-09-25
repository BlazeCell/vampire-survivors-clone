import { Behavior } from 'src/common/game/behavior';
import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { ServiceStage } from 'src/state/services/service-stage';
import { Vector2 } from 'three';
import Container from 'typedi';
import { CharacterProps } from './behavior-character';

const offset = new Vector2();

const _stage = Container.get(ServiceStage);
export class BehaviorMoveByInput extends Behavior {
  compose = (object: GameObject, state: GameState) => {
  }
  reclaim = (object: GameObject, state: GameState) => {
  }
  update = (object: GameObject, state: GameState) => {
    const character = <CharacterProps>object.behaviorProps.character;
    offset.copy(_stage.moveDir)
      .multiplyScalar(character.moveSpeed * state.deltaTime)
    ;
    object.rawPos.add(offset);
    if (offset.x !== 0 || offset.y !== 0) {
      object.dir.copy(offset).normalize();
    }
  }
}
