import { PrefabNode } from 'src/common/game/game-object';
import { Vec2 } from 'src/common/utils/three-utils';
import { spriteAtlas } from 'src/data/generated/sprite-atlas';
import { AnimationTrack, BehaviorAnimatorCharacter } from 'src/state/behaviors/behavior-animator-character';
import { BehaviorSpriteInstance } from 'src/state/behaviors/behavior-sprite-instance';

const pivot = Vec2(0.5, 0.0);

export const prefabProp_Staff: PrefabNode = {
  name: 'Staff',
  behaviors: [
    new BehaviorSpriteInstance({
      isStatic: false,
      castsShadow: true,
      posOffset: Vec2(-4, 0),
      pivot,
      frame: spriteAtlas.frames.bloomTest_staff_1,
    }),
    new BehaviorAnimatorCharacter({
      startingTrack: AnimationTrack.Move,
      idle: {
        framesPivoted: [
          {
            frame: spriteAtlas.frames.bloomTest_staff_1,
            pivot,
          },
        ],
      },
      move: {
        framesPivoted: [
          {
            frame: spriteAtlas.frames.bloomTest_staff_1,
            pivot,
          },
          {
            frame: spriteAtlas.frames.bloomTest_staff_2,
            pivot,
          },
          {
            frame: spriteAtlas.frames.bloomTest_staff_3,
            pivot,
          },
          {
            frame: spriteAtlas.frames.bloomTest_staff_4,
            pivot,
          },
          {
            frame: spriteAtlas.frames.bloomTest_staff_5,
            pivot,
          },
          {
            frame: spriteAtlas.frames.bloomTest_staff_6,
            pivot,
          },
          {
            frame: spriteAtlas.frames.bloomTest_staff_7,
            pivot,
          },
          {
            frame: spriteAtlas.frames.bloomTest_staff_8,
            pivot,
          },
          {
            frame: spriteAtlas.frames.bloomTest_staff_9,
            pivot,
          },
          {
            frame: spriteAtlas.frames.bloomTest_staff_10,
            pivot,
          },
          {
            frame: spriteAtlas.frames.bloomTest_staff_11,
            pivot,
          },
          {
            frame: spriteAtlas.frames.bloomTest_staff_12,
            pivot,
          },
        ],
      },
    }),
  ],
};
