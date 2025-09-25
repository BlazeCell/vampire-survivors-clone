import { PrefabNode } from 'src/common/game/game-object';
import { Vec2 } from 'src/common/utils/three-utils';
import { spriteAtlas } from 'src/data/generated/sprite-atlas';
import { AnimationTrack, BehaviorAnimatorCharacter } from 'src/state/behaviors/behavior-animator-character';
import { BehaviorSpriteInstance } from 'src/state/behaviors/behavior-sprite-instance';

const pivot = Vec2(0.5, 0.0);

export const prefabProp_CrystalRock_animated: PrefabNode = {
  name: 'Crystal Rock Animated',
  behaviors: [
    new BehaviorSpriteInstance({
      isStatic: false,
      castsShadow: true,
      posOffset: Vec2(-4, 0),
      pivot,
      frame: spriteAtlas.frames.bloomTest_crystal_1,
    }),
    new BehaviorAnimatorCharacter({
      startingTrack: AnimationTrack.Move,
      idle: {
        framesPivoted: [
          {
            frame: spriteAtlas.frames.bloomTest_crystal_1,
            pivot,
          },
        ],
      },
      move: {
        delay: 0.4,
        framesPivoted: [
          {
            frame: spriteAtlas.frames.bloomTest_crystal_1,
            pivot,
          },
          {
            frame: spriteAtlas.frames.bloomTest_crystal_2,
            pivot,
          },
          {
            frame: spriteAtlas.frames.bloomTest_crystal_3,
            pivot,
          },
          {
            frame: spriteAtlas.frames.bloomTest_crystal_4,
            pivot,
          },
          {
            frame: spriteAtlas.frames.bloomTest_crystal_5,
            pivot,
          },
          {
            frame: spriteAtlas.frames.bloomTest_crystal_6,
            pivot,
          },
          {
            frame: spriteAtlas.frames.bloomTest_crystal_7,
            pivot,
          },
          {
            frame: spriteAtlas.frames.bloomTest_crystal_8,
            pivot,
          },
        ],
      },
    }),
  ],
};


export const prefabProp_CrystalRock_1: PrefabNode = {
  name: 'Crystal Rock v1',
  behaviors: [
    new BehaviorSpriteInstance({
      isStatic: false,
      castsShadow: true,
      posOffset: Vec2(-4, 0),
      pivot,
      frame: spriteAtlas.frames.bloomTest_crystal_1,
    }),
  ],
};
export const prefabProp_CrystalRock_2: PrefabNode = {
  name: 'Crystal Rock v2',
  behaviors: [
    new BehaviorSpriteInstance({
      isStatic: false,
      castsShadow: true,
      posOffset: Vec2(-4, 0),
      pivot,
      frame: spriteAtlas.frames.bloomTest_crystal_2,
    }),
  ],
};
export const prefabProp_CrystalRock_3: PrefabNode = {
  name: 'Crystal Rock v3',
  behaviors: [
    new BehaviorSpriteInstance({
      isStatic: false,
      castsShadow: true,
      posOffset: Vec2(-4, 0),
      pivot,
      frame: spriteAtlas.frames.bloomTest_crystal_3,
    }),
  ],
};
export const prefabProp_CrystalRock_4: PrefabNode = {
  name: 'Crystal Rock v4',
  behaviors: [
    new BehaviorSpriteInstance({
      isStatic: false,
      castsShadow: true,
      posOffset: Vec2(-4, 0),
      pivot,
      frame: spriteAtlas.frames.bloomTest_crystal_4,
    }),
  ],
};
export const prefabProp_CrystalRock_5: PrefabNode = {
  name: 'Crystal Rock v5',
  behaviors: [
    new BehaviorSpriteInstance({
      isStatic: false,
      castsShadow: true,
      posOffset: Vec2(-4, 0),
      pivot,
      frame: spriteAtlas.frames.bloomTest_crystal_5,
    }),
  ],
};
export const prefabProp_CrystalRock_6: PrefabNode = {
  name: 'Crystal Rock v6',
  behaviors: [
    new BehaviorSpriteInstance({
      isStatic: false,
      castsShadow: true,
      posOffset: Vec2(-4, 0),
      pivot,
      frame: spriteAtlas.frames.bloomTest_crystal_6,
    }),
  ],
};
export const prefabProp_CrystalRock_7: PrefabNode = {
  name: 'Crystal Rock v7',
  behaviors: [
    new BehaviorSpriteInstance({
      isStatic: false,
      castsShadow: true,
      posOffset: Vec2(-4, 0),
      pivot,
      frame: spriteAtlas.frames.bloomTest_crystal_7,
    }),
  ],
};
export const prefabProp_CrystalRock_8: PrefabNode = {
  name: 'Crystal Rock v8',
  behaviors: [
    new BehaviorSpriteInstance({
      isStatic: false,
      castsShadow: true,
      posOffset: Vec2(-4, 0),
      pivot,
      frame: spriteAtlas.frames.bloomTest_crystal_8,
    }),
  ],
};
