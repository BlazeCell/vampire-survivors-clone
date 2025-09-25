import { GameState } from 'src/common/game/game-state';
import { DistinctRecycler, Recyclable } from 'src/common/data-structures/recycler';
import { Expand } from 'src/common/utils/ts-utils';

type GameIntervalOptions = {
  delay: number,
  initialDelay?: number,
  onTrigger: () => Promise<void>,
};
type GameIntervalProps = Expand<Required<GameIntervalOptions> & {
  elapsedTime: number,
  isActive: boolean,
}>;

export class GameInterval implements Recyclable<GameInterval> {
  public props: GameIntervalProps;

  compose = (options: GameIntervalOptions) => {
    let {
      delay,
      initialDelay = 0,
      onTrigger,
    } = options;

    this.props = {
      delay,
      initialDelay,
      onTrigger,
      elapsedTime: 0,
      isActive: true,
    };

    return this;
  };
  reclaim = () => {
    if (this.props.isActive) {
      this.props.isActive = false;
      recyclerGameIntervals.reclaim(this);
    }
  };
  update = (state: GameState) => {
    let {
      delay,
      initialDelay,
      onTrigger,
    } = this.props;
    
    delay = initialDelay >= 0 ? initialDelay : delay;

    this.props.elapsedTime += state.deltaTime;
    if (this.props.elapsedTime > delay) {
      if (delay > 0) {
        this.props.elapsedTime %= delay;
      }
      else {
        this.props.elapsedTime = 0;
      }

      this.props.initialDelay = -1;

      onTrigger();
    }
  };
  reset = (delay?: number, resetTime = true) => {
    if (resetTime) {
      this.props.elapsedTime = 0;
    }
    if (delay !== null) {
      this.props.delay = delay;
    }
  };
}

export const recyclerGameIntervals = new DistinctRecycler(GameInterval);
