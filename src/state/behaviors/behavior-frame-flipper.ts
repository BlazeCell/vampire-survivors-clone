import { Behavior } from 'src/common/game/behavior';
import { GameInterval, recyclerGameIntervals } from 'src/common/game/game-interval';
import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { SpriteFramePivoted } from 'src/data/generated/sprite-atlas';
import { SpriteInstanceProps } from 'src/state/behaviors/behavior-sprite-instance';

type FrameFlipperOptions = {
  framesPivoted: SpriteFramePivoted[],
  delay?: number,
};
type FrameFlipperSettings = Required<FrameFlipperOptions>;
export type FrameFlipperProps = {
  interval: GameInterval,
};

export class BehaviorFrameFlipper extends Behavior {
  private props: FrameFlipperSettings;

  constructor(
    options: FrameFlipperOptions,
  ) {
    super();
    this.props = {
      delay: 0.12,
      ...options,
    };
  }

  compose = (object: GameObject, state: GameState) => {
    const {
      framesPivoted,
      delay,
    } = this.props;

    
    let loopIndex = 0;
    const {
      frame,
      pivot,
    } = framesPivoted[loopIndex];
    (<SpriteInstanceProps>object.behaviorProps.sprite).setFrame(frame, pivot);
    
    object.behaviorProps.frameFlipper = {
      interval: recyclerGameIntervals.compose({
        delay,
        onTrigger: async () => {
          const sprite = <SpriteInstanceProps>object.behaviorProps.sprite;

          ++loopIndex;
          if (loopIndex > framesPivoted.length) {
            loopIndex = 0;
          }
          const {
            frame,
            pivot,
          } = framesPivoted[loopIndex];
          sprite.setFrame(frame, pivot);
        }
      }),
    };
  }
  reclaim = (object: GameObject, state: GameState) => {
    let props = <FrameFlipperProps>object.behaviorProps.frameFlipper;
    props.interval.reclaim();
    delete object.behaviorProps.frameFlipper;
  };
}
