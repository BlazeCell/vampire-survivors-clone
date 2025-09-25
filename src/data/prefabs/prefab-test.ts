import { CollisionLayer } from 'src/common/constants';
import { PrefabRecycler } from 'src/common/data-structures/prefab-recycler';
import { BehaviorColliderCircle } from 'src/common/game/collision';
import { PrefabNode } from 'src/common/game/game-object';
import { Vec4 } from 'src/common/utils/three-utils';
import { spriteAtlas } from 'src/data/generated/sprite-atlas';
import { BehaviorSpriteInstance, RenderLayer } from 'src/state/behaviors/behavior-sprite-instance';

const prefabTest: PrefabNode = {
  name: 'Prefab Test',
  behaviors: [
    new BehaviorSpriteInstance({
      isStatic: true,
      frame: spriteAtlas.frames.general_debugCircle_100,
      color: Vec4(1.0, 0.0, 1.0, 0.5),
      layer: RenderLayer.Environment,
    }),
    new BehaviorColliderCircle({
      layer: CollisionLayer.Environment,
      radius: 50,
      isStatic: true,
      isKinematic: false,
    }),
  ],
};

export const recyclerProxyTest = new PrefabRecycler(prefabTest);