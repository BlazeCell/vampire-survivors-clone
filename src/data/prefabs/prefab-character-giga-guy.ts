import { CollisionLayer } from 'src/common/constants';
import { BehaviorColliderAABB } from 'src/common/game/collision';
import { PrefabNode } from 'src/common/game/game-object';
import { Vec2 } from 'src/common/utils/three-utils';
import { spriteAtlas } from 'src/data/generated/sprite-atlas';
import { AnimationTrack, BehaviorAnimatorCharacter } from 'src/state/behaviors/behavior-animator-character';
import { BehaviorSpriteInstance } from 'src/state/behaviors/behavior-sprite-instance';
import { Vector2 } from 'three';

const pivot = Vec2(0.5, 0.0);

export const prefabCharacter_GigaGuy: PrefabNode = {
  flipByDirX: true,
  behaviors: [
    new BehaviorSpriteInstance({
      isStatic: false,
      castsShadow: true,
      posOffset: Vec2(-4, 0),
      pivot,
      frame: spriteAtlas.frames.general_spriteGigaGuy_1,
    }),
    new BehaviorAnimatorCharacter({
      startingTrack: AnimationTrack.Move,
      idle: {
        framesPivoted: [
          {
            frame: spriteAtlas.frames.general_spriteGigaGuy_1,
            pivot,
          },
        ],
      },
      move: {
        framesPivoted: [
          {
            frame: spriteAtlas.frames.general_spriteGigaGuy_1,
            pivot,
          },
          {
            frame: spriteAtlas.frames.general_spriteGigaGuy_2,
            pivot,
          },
          {
            frame: spriteAtlas.frames.general_spriteGigaGuy_3,
            pivot,
          },
          {
            frame: spriteAtlas.frames.general_spriteGigaGuy_4,
            pivot,
          },
          {
            frame: spriteAtlas.frames.general_spriteGigaGuy_5,
            pivot,
          },
          {
            frame: spriteAtlas.frames.general_spriteGigaGuy_6,
            pivot,
          },
          {
            frame: spriteAtlas.frames.general_spriteGigaGuy_7,
            pivot,
          },
        ],
      },
    }),
    new BehaviorColliderAABB({
      center: new Vector2(0, 21),
      size: new Vector2(16, 42),
      layer: CollisionLayer.Player,
      isStatic: false,
      isKinematic: false,
      boundsColor: true,
    }),
  ],
};
