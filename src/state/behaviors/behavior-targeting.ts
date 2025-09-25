import { Behavior } from 'src/common/game/behavior';
import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';

type TargetingOptions<T = any> = {
  updateData: (object: GameObject) => void,
  getValidTargets: (data: T, object: GameObject) => GameObject[],
  rankTarget: (data: T, pendingTarget: GameObject) => number,
  maxRank?: number,
};
type TargetingSettings<T = any> = Required<TargetingOptions<T>>;
export type TargetingProps<T> = {
  target: GameObject,
  maxRank: number,
  data: T,
};
export class BehaviorTargeting<T = any> extends Behavior {
  private props: TargetingSettings<T>;
  constructor(
    options: TargetingOptions<T>,
  ) {
    super();
    this.props = {
      maxRank: 1,
      ...options,
    };
  }

  compose = (object: GameObject, state: GameState) => {
    object.behaviorProps.targeting = <TargetingProps<T>>{
      target: null,
      maxRank: this.props.maxRank,
      data: {},
    };
  }
  reclaim = (object: GameObject, state: GameState) => {
    delete object.behaviorProps.targeting;
  };
  update = (object: GameObject, state: GameState) => {
    const targeting = <TargetingProps<T>>object.behaviorProps.targeting;
    this.props.updateData(object);
    if (targeting.target) {
      if (this.props.rankTarget(targeting.data, targeting.target) > targeting.maxRank) {
        targeting.target = null;
      }
    }

    if (!targeting.target) {
      const targets = this.props.getValidTargets(targeting.data, object);
      let currRank = Number.POSITIVE_INFINITY;
      let currTarget: GameObject = null;
      for (let index = 0; index < targets.length; ++index) {
        const target = targets[index];
        const rank = this.props.rankTarget(targeting.data, target);
        if (rank < currRank && rank <= targeting.maxRank) {
          currRank = rank;
          currTarget = target;
        }
      }
      targeting.target = currTarget;
    }
  }
}
