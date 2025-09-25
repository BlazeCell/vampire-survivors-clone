import { CollisionLayer } from 'src/common/constants';
import { BVH2 } from 'src/common/data-structures/bvh';
import { ColliderProps } from 'src/common/game/collision';
import { GameObject } from 'src/common/game/game-object';
import { box2DistanceToPointSq } from 'src/common/utils/three-utils';
import { NDict } from 'src/common/utils/ts-utils';
import { PointLightProps } from 'src/state/behaviors/behavior-point-light';
import { SpriteInstanceProps } from 'src/state/behaviors/behavior-sprite-instance';
import { Box2, Vector2Like } from 'three';

interface StateGroup<T = any> {
  cullByBox: (box: Box2) => T[],
};
class StateGroupStaticAndActiveWithAABB<T = any> implements StateGroup<T> {
  static: BVH2<T>;
  active: T[];

  constructor(
    private getAABB: (obj: T) => Box2,
    private sort?: (a: T, b: T) => number,
  ) {
    this.static = new BVH2<T>(getAABB);
    this.active = [];
  }
  
  cullByBox = (box: Box2) => {
    const results = this.static.getCulledItems(box);
    results.push(...this.active.filter(obj => 
      box.intersectsBox(this.getAABB(obj))
    ));
    this.sort && results.sort(this.sort);
    return results;
  }
};
class StateGroupListWithRadius<T = any> implements StateGroup<T> {
  list: T[];

  constructor(
    private getPos: (obj: T) => Vector2Like,
    private getRadius: (obj: T) => number,
    private sort?: (a: T, b: T) => number,
  ) {
    this.list = [];
  }
  
  cullByBox = (box: Box2) => {
    const results = this.list.filter(obj => {
      const radius = this.getRadius(obj);
      return box2DistanceToPointSq(box, this.getPos(obj)) <= (radius * radius);
    });
    this.sort && results.sort(this.sort);
    return results;
  }
};
class StateGroupListNoCulling<T = any> implements StateGroup<T> {
  list: T[];

  constructor() {
    this.list = [];
  }
  
  cullByBox = (box: Box2) => {
    return this.list;
  }
};



const getSpriteAABBForGameObject = (obj: GameObject) => (<SpriteInstanceProps>obj.behaviorProps.sprite).bounds;
const getColliderAABBForGameObject = (obj: GameObject) => {
  const coll = <ColliderProps>obj.behaviorProps.collider;
  coll.updateAABB(obj);
  return coll.aabb;
};
const getPointLightPos = (obj: GameObject) => obj.rawWorldPos;
const getPointLightRadius = (obj: GameObject) => (<PointLightProps>obj.behaviorProps.pointLight).range;

const sortSprites = (objA: GameObject, objB: GameObject) => {
  const spriteA = <SpriteInstanceProps>objA.behaviorProps.sprite;
  const spriteB = <SpriteInstanceProps>objB.behaviorProps.sprite;

  const depthA = -(objA.rawWorldPos.y + spriteA.posOffset.y) + (spriteA.isTransparent ? spriteA.layerOffset : -10000 - spriteA.layerOffset);
  const depthB = -(objB.rawWorldPos.y + spriteB.posOffset.y) + (spriteB.isTransparent ? spriteB.layerOffset : -10000 - spriteB.layerOffset);
  
  return depthA - depthB;
}

export const groupSprites = new StateGroupStaticAndActiveWithAABB<GameObject>(getSpriteAABBForGameObject, sortSprites);
export const groupShadowCasters = new StateGroupStaticAndActiveWithAABB<GameObject>(getSpriteAABBForGameObject, sortSprites);

export const groupPointLights = new StateGroupListWithRadius<GameObject>(getPointLightPos, getPointLightRadius);
export const groupDirLights = new StateGroupListNoCulling<GameObject>();

export const groupColliders = new StateGroupStaticAndActiveWithAABB<GameObject>(getColliderAABBForGameObject);
export const groupsCollidersByLayer: NDict<StateGroupStaticAndActiveWithAABB<GameObject>> = {
  [CollisionLayer.Environment]: new StateGroupStaticAndActiveWithAABB<GameObject>(getColliderAABBForGameObject),
  [CollisionLayer.Enemy]: new StateGroupStaticAndActiveWithAABB<GameObject>(getColliderAABBForGameObject),
  [CollisionLayer.PlayerProjectile]: new StateGroupStaticAndActiveWithAABB<GameObject>(getColliderAABBForGameObject),
  [CollisionLayer.Player]: new StateGroupStaticAndActiveWithAABB<GameObject>(getColliderAABBForGameObject),
  [CollisionLayer.Collectible]: new StateGroupStaticAndActiveWithAABB<GameObject>(getColliderAABBForGameObject),
  [CollisionLayer.EnvironmentProjectile]: new StateGroupStaticAndActiveWithAABB<GameObject>(getColliderAABBForGameObject),
  [CollisionLayer.EnemyProjectile]: new StateGroupStaticAndActiveWithAABB<GameObject>(getColliderAABBForGameObject),
  [CollisionLayer.Debug]: new StateGroupStaticAndActiveWithAABB<GameObject>(getColliderAABBForGameObject),
};
