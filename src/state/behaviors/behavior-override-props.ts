import { GameObject } from 'src/common/game/game-object';
import { Behavior, BehaviorPriority } from 'src/common/game/behavior';
import { merge } from 'lodash-es';
import { GameState } from 'src/common/game/game-state';

export class BehaviorOverrideProps extends Behavior {
  priority = BehaviorPriority.Low;
  private props: any;

  constructor(
    options: any,
  ) {
    super();
    this.props = {
      ...options,
    };
  }

  compose = (object: GameObject, state: GameState) => {
    merge(object.behaviorProps, this.props);
  }
  reclaim = (object: GameObject, state: GameState) => {
    // Do nothing...
  };
}
