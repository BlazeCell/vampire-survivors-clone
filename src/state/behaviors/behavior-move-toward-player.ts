
import { Vector2 } from 'three';
import { Behavior } from 'src/common/game/behavior';
import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';

type Options = {
  getSpeed?: (object: GameObject) => number,
};
type Props = Required<Options>;

const getDefaultSpeed = (object: GameObject) => 100;

const offset = new Vector2();
export class BehaviorMoveTowardPlayer extends Behavior {
  private props: Props;
  constructor(
    options: Options,
  ) {
    super();
    this.props = {
      getSpeed: getDefaultSpeed,
      ...options,
    };
  }

  compose = (object: GameObject, state: GameState) => {

  }
  reclaim = (object: GameObject, state: GameState) => {

  };
  update = (object: GameObject, state: GameState) => {
    const speed = this.props.getSpeed(object) * state.deltaTime;
    const speedSq = speed * speed;
    offset.subVectors(state.player.rawWorldPos, object.rawWorldPos);
    if (offset.x !== 0 && offset.y !== 0) {
      object.dir.copy(offset).normalize();
    }
    if (offset.lengthSq() > speedSq) {
      offset.copy(object.dir).multiplyScalar(speed);
    }
    object.rawPos.add(offset);
  }

}
