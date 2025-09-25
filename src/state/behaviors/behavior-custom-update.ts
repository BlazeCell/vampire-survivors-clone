import { Behavior } from 'src/common/game/behavior';
import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { Expand } from 'src/common/utils/ts-utils';

type CustomUpdateOptions = Expand<{
  compose?: (object: GameObject, state: GameState) => void,
  update: (object: GameObject, state: GameState) => void,
  reclaim?: (object: GameObject, state: GameState) => void,
}>;

export class BehaviorCustomUpdate extends Behavior {
  constructor(
    options: CustomUpdateOptions,
  ) {
    super();
    this.update = options.update;
    this.compose = options.compose ?? ((object: GameObject, state: GameState) => {
      // Do nothing...
    })
    this.reclaim = options.reclaim ?? ((object: GameObject, state: GameState) => {
      // Do nothing...
    })
  }
}
