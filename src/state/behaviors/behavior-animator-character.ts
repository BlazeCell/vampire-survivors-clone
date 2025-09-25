import { Behavior } from 'src/common/game/behavior';
import { GameInterval, recyclerGameIntervals } from 'src/common/game/game-interval';
import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { Expand, ExpandDeep } from 'src/common/utils/ts-utils';
import { SpriteFramePivoted } from 'src/data/generated/sprite-atlas';
import { SpriteInstanceProps } from 'src/state/behaviors/behavior-sprite-instance';

type AnimatorFramesOptions = {
  framesPivoted: SpriteFramePivoted[],
  delay?: number,
};
type AnimatorFramesProps = Expand<Required<AnimatorFramesOptions>>;

export enum AnimationTrack {
  Idle = 'idle',
  Move = 'move',
};

type AnimatorCharacterOptions = {
  startingTrack?: AnimationTrack,
  idle?: AnimatorFramesOptions,
  move?: AnimatorFramesOptions,
};
type AnimatorCharacterSettings = Expand<Required<AnimatorCharacterOptions> & {
  idle: AnimatorFramesProps,
  move: AnimatorFramesProps,
}>;
export type AnimatorCharacterProps = {
  activeTrack: AnimationTrack,
  index: number,
  interval: GameInterval,
  changeTrack: (delta: AnimationTrack) => void,
}

export class BehaviorAnimatorCharacter extends Behavior {
  private props: AnimatorCharacterSettings;

  constructor(
    options: ExpandDeep<AnimatorCharacterOptions>,
  ) {
    super();
    let {
      idle,
      move,
      ...rest
    } = options;

    if (idle) {
      idle = {
        delay: 0.12,
        ...idle,
      };
    }
    if (move) {
      move = {
        delay: 0.12,
        ...move,
      };
    }

    this.props = {
      startingTrack: AnimationTrack.Idle,
      idle: <AnimatorFramesProps>idle,
      move: <AnimatorFramesProps>move,
      ...rest,
    };
  }

  compose = (object: GameObject, state: GameState) => {
    let {
      startingTrack,
    } = this.props;

    let track = this.props[startingTrack];
    let delay = track?.delay || Number.POSITIVE_INFINITY;

    (<AnimatorCharacterProps>object.behaviorProps.animation) = {
      activeTrack: startingTrack,
      index: 0,
      interval: recyclerGameIntervals.compose({
        delay,
        onTrigger: async () => {
          let sprite = <SpriteInstanceProps>object.behaviorProps.sprite;
          let animation = <AnimatorCharacterProps>object.behaviorProps.animation;
          let {
            activeTrack,
            index,
          } = animation;

          let track = <AnimatorFramesProps>this.props[activeTrack];
          index = (index + 1) % track.framesPivoted.length;
          const {
            frame,
            pivot,
          } = track.framesPivoted[index];
          sprite.setFrame(frame, pivot);
          animation.index = index;
        }
      }),
      changeTrack: (delta: AnimationTrack) => {
        let sprite = <SpriteInstanceProps>object.behaviorProps.sprite;
        let animation = <AnimatorCharacterProps>object.behaviorProps.animation;

        let track = <AnimatorFramesProps>this.props[delta];
        let delay = track?.delay || Number.POSITIVE_INFINITY;

        animation.index = 0;
        animation.activeTrack = delta;
        animation.interval.reset(delay);
        if (track) {
          const {
            frame,
            pivot,
          } = track.framesPivoted[animation.index];
          sprite.setFrame(frame, pivot);
        }
      },
    };
  }
  reclaim = (object: GameObject, state: GameState) => {
    let props = <AnimatorCharacterProps>object.behaviorProps.animation;
    props.interval.reclaim();
    delete object.behaviorProps.animation;
  };

}
