import { uniq } from 'lodash-es';
import { CollisionLayer } from 'src/common/constants';
import { Recycler } from 'src/common/data-structures/recycler';
import { Behavior } from 'src/common/game/behavior';
import { BehaviorColliderAABB, BehaviorColliderCircle, BehaviorColliderOBB } from 'src/common/game/collision';
import { GameObject, recyclerGameObjects } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { Vec2 } from 'src/common/utils/three-utils';
import { spriteAtlas } from 'src/data/generated/sprite-atlas';
import { proxyMap, StageTags } from 'src/data/prefabs/stage-tags';
import { BehaviorSpriteInstance, RenderLayer } from 'src/state/behaviors/behavior-sprite-instance';
import { Object3D, Vector2 } from 'three';

export const StageObjType = {
  SPRITE: 1,
  RECT: 2,
  POINT: 3,
  ELLIPSE: 4,
  PATH: 5,
  POLYGON: 6,
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
type StageObjType = typeof StageObjType[keyof typeof StageObjType];

// TODO: use typeguards to differentiate layer types

type StageObj = {
  type: StageObjType,
  points: Vec2[],
  angleInterp: number,
  scale: Vec2,
  tags: string[],
  name?: string,
}

type StageLayer = {
  tags: string[],
  data: StageObj[],
}

const pos = new Vector2();
const halfSize = new Vector2();

export class StageRecycler implements Recycler<GameObject> {
  constructor(
    protected name: string,
    protected layers: StageLayer[] = [],
  ) {
    this.layers = layers;
  }

  compose = (source: Object3D, state: GameState) => {
    const stage = recyclerGameObjects.compose(source, state, { name: this.name });

    this.layers.forEach(layer => {
      const layerObj = recyclerGameObjects.compose(stage, state, { name: 'stage-layer' });
      layer.data.forEach(item => {
        const {
          type,
          points,
          angleInterp,
          scale,
          name,
        } = item;

        const tags = uniq([
          ...layer.tags,
          ...item.tags,
        ]);

        if (
          type === StageObjType.SPRITE ||
          type === StageObjType.RECT
        ) {
          pos.x = points[0].x;
          pos.y = points[0].y;
          halfSize.x = points[1].x;
          halfSize.y = points[1].y;
        }
        else
        if (type === StageObjType.ELLIPSE) {
          pos.x = points[0].x;
          pos.y = points[0].y;
          const r = Math.min(points[1].x, points[1].y);
          halfSize.set(r, r);
        }
        else {
          pos.set(0, 0);
          halfSize.set(0, 0);
        }

        let obj: GameObject;

        //
        // PROXIES
        //
        const proxyTag = tags.find(x => x.includes(StageTags.PROXY));
        const proxyKey = proxyTag?.split(':')?.[1];
        if (proxyKey) {
          const {
            prefab,
            x = 0,
            y = 0,
          } = proxyMap[proxyKey];

          pos.x += halfSize.x * x;
          pos.y += halfSize.y * y;

          obj = prefab.compose(layerObj, state);
        }
        else {
          //
          // BEHAVIORS
          //
          const behaviors: Behavior[] = [];
          if (
            type === StageObjType.SPRITE &&
            !tags.includes(StageTags.INVISIBLE)
          ) {
            behaviors.push(
              new BehaviorSpriteInstance({
                frame: spriteAtlas.frames[name],
                layer: RenderLayer.Environment,
              })
            );
          }
          if (tags.includes(StageTags.COLLIDER)) {
            if (
              type === StageObjType.SPRITE ||
              type === StageObjType.RECT
            ) {
              // Does the rotation leave us acis-aligned or not?
              if ((angleInterp * 4) % 1 === 0) {
                behaviors.push(
                  new BehaviorColliderAABB({
                    layer: CollisionLayer.Environment,
                    isStatic: true,
                    center: new Vector2(0, 0),
                    size: halfSize.clone().multiplyScalar(2),
                    boundsColor: true,
                    aabbColor: true,
                  })
                );
              }
              else {
                behaviors.push(
                  new BehaviorColliderOBB({
                    layer: CollisionLayer.Environment,
                    isStatic: true,
                    halfSize: halfSize.clone(),
                    boundsColor: true,
                    aabbColor: true,
                  })
                );
              }
            }
            else
            if (type === StageObjType.ELLIPSE) {
              behaviors.push(
                new BehaviorColliderCircle({
                  layer: CollisionLayer.Environment,
                  isStatic: true,
                  radius: halfSize.x,
                  boundsColor: true,
                  aabbColor: true,
                })
              );
            }
          }

          obj = recyclerGameObjects.compose(layerObj, state, { name, behaviors });
        }

        obj.scale.x = scale.x;
        obj.scale.y = scale.y;
        obj.angleInterp = angleInterp;
        obj.rawPos.copy(pos);
        obj.updateMatrixWorld(true);
      });
    });

    return stage;
  }
  reclaim = (instance: GameObject, state: GameState) => {
    recyclerGameObjects.reclaim(instance, state);
  }
}