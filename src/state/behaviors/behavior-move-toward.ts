
import { Behavior } from 'src/common/game/behavior';
import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { Vector2 } from 'three';

type Options = {
  target: GameObject,
  speed?: number,
};
type Props = Required<Options>;

const offset = new Vector2();
export class BehaviorMoveTowards extends Behavior {
  private props: Props;
  constructor(
    options: Options,
  ) {
    super();
    this.props = {
      speed: 100,
      ...options,
    };
  }

  compose = (object: GameObject, state: GameState) => {

  }
  reclaim = (object: GameObject, state: GameState) => {

  };
  update = (object: GameObject, state: GameState) => {
    let speed = this.props.speed * state.deltaTime;
    let speed2 = speed * speed;
    offset.subVectors(
      this.props.target.rawWorldPos,
      object.rawWorldPos
    );
    if (offset.lengthSq() > speed2) {
      offset.normalize().multiplyScalar(speed);
    }
    object.rawPos.add(offset);
  }

}
