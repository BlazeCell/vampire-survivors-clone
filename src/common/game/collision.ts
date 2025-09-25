
import boxIntersect from 'box-intersect';
import { cloneDeep } from 'lodash-es';
import { CollisionLayer } from 'src/common/constants';
import { GameState } from 'src/common/game/game-state';
import { swapRemove } from 'src/common/utils/array-utils';
import { RenderLayer } from 'src/state/behaviors/behavior-sprite-instance';
import { groupColliders, groupsCollidersByLayer } from 'src/state/state-groups';
import { AlwaysDepth, Box2, BufferGeometry, Line, LineBasicMaterial, Vector2, Vector3 } from 'three';
import { getOverlapingPointsWithinHulls } from '../utils/intersects_Hulls';
import { TAU } from '../utils/three-utils';
import { Expand } from '../utils/ts-utils';
import { Behavior } from './behavior';
import { GameObject } from './game-object';

const CL = CollisionLayer;

const CollisionMatrix: { [key: number]: number } = {
  [CL.None] :                  CL.None,
  [CL.Environment] :           CL.None,
  [CL.Player] :                CL.Environment | CL.Enemy,
  [CL.Enemy] :                 CL.Environment | CL.Enemy,
  [CL.Collectible] :           CL.Player,
  [CL.EnvironmentProjectile] : CL.Player | CL.Enemy,
  [CL.PlayerProjectile] :      CL.Enemy,
  [CL.EnemyProjectile] :       CL.Player,
} as const;

const ColliderType = {
  None   : 0,
  AABB   : 1,
  OBB    : 2,
  Circle : 3,
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
type ColliderType = typeof ColliderType[keyof typeof ColliderType];

type ColliderOptions = Expand<{
  layer?: CollisionLayer,
  offsetVelocity?: Vector2,
  knockbackVelocity?: Vector2,
  knockbackDampening?: number,
  isStatic?: boolean,
  isKinematic?: boolean,
  boundsColor?: string | boolean,
  aabbColor?: string | boolean,
  onCollision?: (state: GameState, collided: GameObject, impactThrust: Vector2) => void,
}>;
export type ColliderProps = Expand<Required<ColliderOptions> & {
  type: ColliderType,
  aabb: Box2,
  boundsLine: Line,
  aabbLine: Line,
  updateAABB: (obj: GameObject) => void,
  intersect: (objA: GameObject, objB: GameObject, thrust?: Vector2) => boolean,
}>;

export abstract class BehaviorCollider<TProps extends ColliderProps = ColliderProps>  extends Behavior {
  protected props: TProps;

  constructor(
    options: ColliderOptions,
    type: ColliderType,
    updateAABB: (obj: GameObject) => void,
    intersect: (objA: GameObject, objB: GameObject, thrust?: Vector2) => boolean,
  ) {
    super();
    let {
      boundsColor,
      aabbColor,
      ...rest
    } = options;

    if (boundsColor === true) {
      boundsColor = '#0000ff';
    }
    if (aabbColor === true) {
      aabbColor = '#ff00ff';
    }

    this.props = <TProps>{
      layer: CollisionLayer.None,
      offsetVelocity: new Vector2(),
      knockbackVelocity: new Vector2(),
      knockbackDampening: 1,
      isStatic: false,
      isKinematic: false,
      boundsColor: boundsColor || false,
      aabbColor: aabbColor || false,
      onCollision: null,
      ...rest,
      type,
      aabb: new Box2(),
      boundsLine: null,
      aabbLine: null,
      updateAABB,
      intersect,
    }
  }

  compose = (object: GameObject, state: GameState) => {
    if (object.behaviorProps.collider?.type) {
      throw new Error('[BehaviorCollider.Compose] GameObject already has BehaviorCollider');
    }
    object.behaviorProps.collider = cloneDeep(this.props);
  }
  afterOverride = (object: GameObject, state: GameState) => {
    const coll = <ColliderProps>object.behaviorProps.collider;
    if (coll.boundsColor) {
      const mat = new LineBasicMaterial({
        color: <string>coll.boundsColor,
        fog: false,
        depthFunc: AlwaysDepth,
      });
      const geom = new BufferGeometry();
      coll.boundsLine = new Line(geom, mat);
      coll.boundsLine.position.z = RenderLayer.Debug;
      coll.boundsLine.updateMatrixWorld();
      state.debugScene.add(coll.boundsLine);
    }
    if (coll.aabbColor) {
      const mat = new LineBasicMaterial({
        color: <string>coll.aabbColor,
        fog: false,
        depthFunc: AlwaysDepth,
      });
      const geom = new BufferGeometry();
      coll.aabbLine = new Line(geom, mat);
      coll.aabbLine.position.z = RenderLayer.Debug;
      coll.aabbLine.updateMatrixWorld();
      state.debugScene.add(coll.aabbLine);
    }

    if (coll.isStatic) {
      groupColliders.static.push(object);
      groupsCollidersByLayer[coll.layer].static.push(object);
    }
    else {
      groupColliders.active.push(object);
      groupsCollidersByLayer[coll.layer].active.push(object);
    }
  }
  reclaim = (object: GameObject, state: GameState) => {
    const coll = <ColliderProps>object.behaviorProps.collider;
    if (coll.isStatic) {
      swapRemove(groupColliders.static, object);
      swapRemove(groupsCollidersByLayer[coll.layer].static, object);
    }
    else {
      swapRemove(groupColliders.active, object);
      swapRemove(groupsCollidersByLayer[coll.layer].active, object);
    }
    coll.type = ColliderType.None;
    if (coll.boundsLine) {
      state.debugScene.remove(coll.boundsLine);
      coll.boundsLine = null;
    }
    if (coll.aabbLine) {
      state.debugScene.remove(coll.aabbLine);
      coll.aabbLine = null;
    }
    delete object.behaviorProps.collider;
  };
}

const boxA = new Box2();
const posA = new Vector2();
const posB = new Vector2();
const posC = new Vector2();
const cornersA: Vector2[] = [
  new Vector2(),
  new Vector2(),
  new Vector2(),
  new Vector2(),
];
const cornersB: Vector2[] = [
  new Vector2(),
  new Vector2(),
  new Vector2(),
  new Vector2(),
];
const circlePoints: Vector2[] = new Array(32).fill(0).flatMap(() => ([new Vector2()]));

const randomOffset = (offset: Vector2, length = 1) => {
  offset.random()
    .subScalar(0.5)
    .multiplyScalar(length);
  ;
  return offset;
}

const setAABBCorners = (
  aabb: Box2,
  corners: Vector2[],
) => {
  corners[0].set(
    aabb.min.x,
    aabb.min.y,
  );
  corners[1].set(
    aabb.max.x,
    aabb.min.y,
  );
  corners[2].set(
    aabb.max.x,
    aabb.max.y,
  );
  corners[3].set(
    aabb.min.x,
    aabb.max.y,
  );

  return corners;
}

const setOBBCorners = (
  center: Vector2,
  halfSize: Vector2,
  angleInterp: number,
  corners: Vector2[],
) => {
  corners[0].set(
    -halfSize.x,
    -halfSize.y,
  );
  corners[1].set(
    halfSize.x,
    -halfSize.y,
  );
  corners[2].set(
    halfSize.x,
    halfSize.y,
  );
  corners[3].set(
    -halfSize.x,
    halfSize.y,
  );

  let rotCos = Math.cos(TAU * angleInterp);
  let rotSin = Math.sin(TAU * angleInterp);

  for (let index = 0; index < corners.length; ++index) {
    let c = corners[index];
    c.set(
      c.x * rotCos - c.y * rotSin,
      c.x * rotSin + c.y * rotCos,
    );
    c.add(center);
  }

  return corners;
}

const setCirclePoints = (
  center: Vector2,
  radius: number,
  points: Vector2[],
) => {
  for (let index = 0; index < points.length; ++index) {
    const angle = (index / points.length) * TAU;
    const point = points[index].copy(center);
    point.y += radius;
    point.rotateAround(center, angle);
  }

  return points;
}

let diffA = new Vector2();
let diffB = new Vector2();
const intersectLine_Line_interp = (
  p0: Vector2,
  p1: Vector2,
  p2: Vector2,
  p3: Vector2
) => {
  diffA.subVectors(p1, p0);
  diffB.subVectors(p3, p2);

  let s = (-diffA.y * (p0.x - p2.x) + diffA.x * (p0.y - p2.y)) / (-diffB.x * diffA.y + diffA.x * diffB.y);
  let t = ( diffB.x * (p0.y - p2.y) - diffB.y * (p0.x - p2.x)) / (-diffB.x * diffA.y + diffA.x * diffB.y);

  if (isNaN(s) || isNaN(t)) {
    return false;
  }

  return t;
}

const flattenThrust = (thrust: Vector2) => {
  if (thrust.x !== 0 && thrust.y !== 0) {
    if (thrust.y * thrust.y < thrust.x * thrust.x) {
      thrust.x = 0;
    }
    else {
      thrust.y = 0;
    }
  }
}

const intersectAABB_AABB = (objA: GameObject, objB: GameObject, thrust: Vector2) => {
  let collA = <ColliderPropsAABB>objA.behaviorProps.collider;
  let collB = <ColliderPropsAABB>objB.behaviorProps.collider;

  boxA.copy(collA.aabb);
  boxA.intersect(collB.aabb);
  boxA.getSize(thrust);
  flattenThrust(thrust);

  // Avoids edge-case where intersection is only 
  //   on edge and thus generates a shunting thrust
  thrust.multiplyScalar(1.0001);

  collA.aabb.getCenter(posA);
  collB.aabb.getCenter(posB);

  if (posA.x < posB.x) {
    thrust.x = -thrust.x;
  }
  if (posA.y < posB.y) {
    thrust.y = -thrust.y;
  }

  let intersected = (
    thrust.x !== 0 ||
    thrust.y !== 0
  );

  return intersected;
};

const intersectAABB_Circle = (objA: GameObject, objB: GameObject, thrust: Vector2) => {
  let collA = <ColliderPropsAABB>objA.behaviorProps.collider;
  let collB = <ColliderPropsCircle>objB.behaviorProps.collider;

  let aabb = collA.aabb;
  let radius = collB.radius;

  posC.copy(objB.rawWorldPos)
    .add(collB.center);

  let dist = aabb.distanceToPoint(posC);
  if (dist < radius) {
    if (dist > 0) {
      aabb.clampPoint(posC, thrust);
      thrust.sub(posC)
        .normalize()
        .multiplyScalar(radius - dist);
    }
    else {
      // Get the nearest corner
      thrust.x = posC.x - aabb.min.x < aabb.max.x - posC.x ? aabb.min.x : aabb.max.x;
      thrust.y = posC.y - aabb.min.y < aabb.max.y - posC.y ? aabb.min.y : aabb.max.y;
      // Offset from the circle's center
      thrust.x = posC.x - thrust.x;
      thrust.y = posC.y - thrust.y;
      // Increase the thrust by the radius
      thrust.x += thrust.x > 0 ? radius : -radius;
      thrust.y += thrust.y > 0 ? radius : -radius;
      flattenThrust(thrust);
    }
  }
  else {
    thrust.set(0, 0);
  }

  let intersected = (
    thrust.x !== 0 ||
    thrust.y !== 0
  );

  return intersected;
};

const axisX = new Vector2();
const axisY = new Vector2();
const clampPointToOBB = (
  point: Vector2,
  center: Vector2,
  halfSize: Vector2,
  corners: Vector2[],
  outResult: Vector2
) => {
  outResult.subVectors(point, center);

  axisX.subVectors(corners[1], corners[0])
    .normalize();
  axisY.subVectors(corners[3], corners[0])
    .normalize();

  // for each OBB axis...
  // ...project d onto that axis to get the distance
  // along the axis of d from the box center
  // then if distance farther than the box extents, clamp to the box
  // then step that distance along the axis to get world coordinate

  let distanceX = axisX.dot(outResult);
  if (distanceX > halfSize.x) distanceX = halfSize.x;
  else if (distanceX < -halfSize.x) distanceX = -halfSize.x;

  var distanceY = axisY.dot(outResult);
  if (distanceY > halfSize.y) distanceY = halfSize.y;
  else if (distanceY < -halfSize.y) distanceY = -halfSize.y;

  outResult.copy(center)
    .add(axisX.multiplyScalar(distanceX))
    .add(axisY.multiplyScalar(distanceY))
  ;

  return outResult;
}

const intersectOBB_Circle = (objA: GameObject, objB: GameObject, thrust: Vector2) => {
  let collA = <ColliderPropsOBB>objA.behaviorProps.collider;
  let collB = <ColliderPropsCircle>objB.behaviorProps.collider;

  let radius = collB.radius;
  let radiusSq = radius * radius;

  posA.copy(objA.rawWorldPos)
    .add(collA.center);
  posB.copy(objB.rawWorldPos)
    .add(collB.center);

  setOBBCorners(
    posA,
    collA.halfSize,
    objA.angleInterp,
    cornersA,
  );

  clampPointToOBB(
    posB,
    posA,
    collA.halfSize,
    cornersA,
    thrust,
  );

  // If equal, the circle is inside the OBB
  if (thrust.equals(posB)) {
    posC.copy(thrust)
      .sub(posA);
    if (posC.x === 0 && posC.y === 0) {
      randomOffset(posC, 10000) // Arbitrarily large value that should exceed the half size of the OBB
        .add(posA);
    }
    else {
      posC.multiplyScalar(10000);
    }
    // Run it again to push the point to the edge of the OBB
    clampPointToOBB(
      posC,
      posA,
      collA.halfSize,
      cornersA,
      thrust,
    );

    thrust.sub(posB);
    let length = thrust.length();
    let scale = (length + radius) / length;
    thrust.multiplyScalar(scale);
  }
  // Outside the OBB
  else {
    thrust.sub(posB);
    let distSq = thrust.lengthSq();

    if (distSq < radiusSq) {
      let dist = Math.sqrt(distSq);
      thrust.normalize()
        .multiplyScalar(radius - dist);
    }
    else {
      thrust.set(0, 0);
    }
  }

  let intersected = (
    thrust.x !== 0 ||
    thrust.y !== 0
  );

  return intersected;
};

const intersectCircle_Circle = (objA: GameObject, objB: GameObject, thrust: Vector2) => {
  let collA = <ColliderPropsCircle>objA.behaviorProps.collider;
  let collB = <ColliderPropsCircle>objB.behaviorProps.collider;

  let radiusA = collA.radius;
  let radiusB = collB.radius;

  let radiusBoth = radiusA + radiusB;

  thrust.copy(objA.rawWorldPos)
    .add(collA.center);
  posB.copy(objB.rawWorldPos)
    .add(collB.center);

  thrust.sub(posB);

  let distSq = thrust.lengthSq();

  if (distSq < radiusBoth * radiusBoth) {
    if (distSq === 0) {
      randomOffset(thrust);
    }
    let dist = Math.sqrt(distSq);
    thrust.normalize()
      .multiplyScalar(radiusBoth - dist);
  }
  else {
    thrust.set(0, 0);
  }

  let intersected = (
    thrust.x !== 0 ||
    thrust.y !== 0
  );

  return intersected;
};


const getNearestPoint = (origin: Vector2, points: Vector2[]) => {
  let nearestIndex = 0;
  let nearestDistSq = origin.distanceToSquared(points[nearestIndex]);
  for (let index = 1; index < points.length; ++index) {
    let point = points[index];
    let distSq = origin.distanceToSquared(point);
    if (distSq < nearestDistSq) {
      nearestDistSq = distSq;
      nearestIndex = index;
    }
  }
  return points[nearestIndex];
}

const interpThrustOBB_OBB = (
  thrust: Vector2,
  overlap: Vector2,
  corners: Vector2[],
) => {
  let shortestInterp = 1;
  let thrustLengthSq = thrust.lengthSq();
  // NOTE: If we still have unit vector after this, we'll try again next frame
  if (thrustLengthSq < 1) {
    randomOffset(thrust, 10000); // Arbitrarily large value that should exceed the half size of the larger OBB
  }

  posC.addVectors(overlap, thrust);
  for (let index = 0; index < cornersA.length; ++index) {
    let interp = intersectLine_Line_interp(
      overlap,
      posC,
      corners[index],
      corners[(index + 1) % corners.length],
    );

    if (
      interp &&
      interp > 0 &&
      interp < 1 &&
      interp < shortestInterp
    ) {
      shortestInterp = <number>interp;
    }
  }

  return shortestInterp;
}

let overlapsA: Vector2[] = [];
let overlapsB: Vector2[] = [];
const intersectHull_Hull = (
  centerA: Vector2,
  centerB: Vector2,
  hullA: Vector2[],
  hullB: Vector2[],
  thrust: Vector2,
) => {
  if (getOverlapingPointsWithinHulls(
    hullA,
    hullB,
    overlapsA,
    overlapsB,
  )) {
    let overlapA: Vector2 = null;
    let overlapB: Vector2 = null;
    let lengthSqA = Number.POSITIVE_INFINITY;
    let lengthSqB = Number.POSITIVE_INFINITY;
    if (overlapsA.length) {
      overlapA = getNearestPoint(centerB, overlapsA);
      lengthSqA = centerB.distanceToSquared(overlapA);
    }
    if (overlapsB.length) {
      overlapB = getNearestPoint(centerA, overlapsB);
      lengthSqB = centerA.distanceToSquared(overlapB);
    }

    if (lengthSqA < lengthSqB) {
      thrust.subVectors(centerA, centerB);
      let interp = interpThrustOBB_OBB(
        thrust,
        overlapA,
        hullB,
      );
      thrust.multiplyScalar(interp);
    }
    else {
      thrust.subVectors(centerB, centerA);
      let interp = interpThrustOBB_OBB(
        thrust,
        overlapB,
        hullA,
      );
      thrust.multiplyScalar(-interp);
    }
  }
  else {
    thrust.set(0, 0);
  }

  let intersected = (
    thrust.x !== 0 ||
    thrust.y !== 0
  );

  return intersected;
}

const intersectABB_OBB = (objA: GameObject, objB: GameObject, thrust: Vector2) => {
  let collA = <ColliderPropsAABB>objA.behaviorProps.collider;
  let collB = <ColliderPropsOBB>objB.behaviorProps.collider;

  collA.aabb.getCenter(posA);
  posB.copy(objB.rawWorldPos)
    .add(collB.center);

  setAABBCorners(
    collA.aabb,
    cornersA,
  );
  setOBBCorners(
    posB,
    collB.halfSize,
    objB.angleInterp,
    cornersB,
  );

  return intersectHull_Hull(
    posA,
    posB,
    cornersA,
    cornersB,
    thrust,
  );
};

const intersectOBB_OBB = (objA: GameObject, objB: GameObject, thrust: Vector2) => {
  let collA = <ColliderPropsOBB>objA.behaviorProps.collider;
  let collB = <ColliderPropsOBB>objB.behaviorProps.collider;

  posA.copy(objA.rawWorldPos)
    .add(collA.center);
  posB.copy(objB.rawWorldPos)
    .add(collB.center);

  setOBBCorners(
    posA,
    collA.halfSize,
    objA.angleInterp,
    cornersA,
  );
  setOBBCorners(
    posB,
    collB.halfSize,
    objB.angleInterp,
    cornersB,
  );

  return intersectHull_Hull(
    posA,
    posB,
    cornersA,
    cornersB,
    thrust,
  );
};

const updateLineLoop = (line: Line, points: Vector2[]) => {
  posC.set(0, 0);
  points.forEach(p => posC.add(p));
  posC.divideScalar(points.length);
  line.position.x = posC.x;
  line.position.y = posC.y;
  line.geometry.setFromPoints(
    [...points, points[0]].map(v => new Vector3(
      v.x - posC.x,
      v.y - posC.y,
      0.0
    ))
  );
}

type ColliderOptionsAABB = Expand<ColliderOptions & {
  center?: Vector2,
  size?: Vector2,
}>;
export type ColliderPropsAABB = Expand<ColliderProps & Required<ColliderOptionsAABB>>;

export class BehaviorColliderAABB extends BehaviorCollider<ColliderPropsAABB> {
  constructor(options: ColliderOptionsAABB) {
    const updateAABB = (obj: GameObject) => {
      const coll = <ColliderPropsAABB>obj.behaviorProps.collider;

      posC.copy(coll.center);
      if (obj.flipByDirX && obj.dir.x < 0) {
        posC.x *= -1;
      }
      posC.add(obj.rawWorldPos);

      // Set the world aabb
      coll.aabb.setFromCenterAndSize(
        posC,
        coll.size,
      );

      if (
        coll.boundsLine ||
        coll.aabbLine
      ) {
        setAABBCorners(
          coll.aabb,
          cornersB,
        );

        if (coll.boundsLine) {
          updateLineLoop(coll.boundsLine, cornersB);
        }
        if (coll.aabbLine) {
          updateLineLoop(coll.aabbLine, cornersB);
        }
      }
    };
    const intersect = (objA: GameObject, objB: GameObject, thrust: Vector2) => {
      const collB = <ColliderPropsAABB>objB.behaviorProps.collider;
      let intersected = false;

      switch (collB.type) {
        case ColliderType.AABB:
          intersected = intersectAABB_AABB(objA, objB, thrust);
        break;
        case ColliderType.OBB:
          intersected = intersectABB_OBB(objA, objB, thrust);
        break;
        case ColliderType.Circle:
          intersected = intersectAABB_Circle(objA, objB, thrust);
        break;
        case ColliderType.None:
        default:
          thrust.set(0, 0);
        break;
      }
      return intersected;
    };

    options = {
      center: new Vector2(0, 0),
      size: new Vector2(2, 2),
      ...options,
    };

    super(
      options,
      ColliderType.AABB,
      updateAABB,
      intersect,
    );
  }
}

type ColliderOptionsOBB = Expand<ColliderOptions & {
  center?: Vector2,
  halfSize?: Vector2,
}>;
export type ColliderPropsOBB = Expand<ColliderProps & Required<ColliderOptionsOBB>>;

export class BehaviorColliderOBB extends BehaviorCollider<ColliderPropsOBB> {
  constructor(options: ColliderOptionsOBB) {
    const updateAABB = (obj: GameObject) => {
      let coll = <ColliderPropsOBB>obj.behaviorProps.collider;

      posC.copy(coll.center);
      if (obj.flipByDirX && obj.dir.x < 0) {
        posC.x *= -1;
      }
      posC.add(obj.rawWorldPos);

      setOBBCorners(
        posC,
        coll.halfSize,
        obj.angleInterp,
        cornersA,
      );

      // Set the world aabb
      coll.aabb.setFromPoints(cornersA);

      if (coll.boundsLine) {
        updateLineLoop(coll.boundsLine, cornersA);
      }
      if (coll.aabbLine) {
        setAABBCorners(
          coll.aabb,
          cornersB,
        );
        updateLineLoop(coll.aabbLine, cornersB);
      }
    };
    const intersect = (objA: GameObject, objB: GameObject, thrust: Vector2) => {
      let collB = <ColliderProps>objB.behaviorProps.collider;
      let intersected = false;

      switch (collB.type) {
        case ColliderType.AABB:
          intersected = intersectABB_OBB(objB, objA, thrust);
          thrust.negate();
        break;
        case ColliderType.OBB:
          intersected = intersectOBB_OBB(objA, objB, thrust);
        break;
        case ColliderType.Circle:
          intersected = intersectOBB_Circle(objA, objB, thrust);
        break;
        case ColliderType.None:
        default:
          thrust.set(0, 0);
        break;
      }
      return intersected;
    };

    options = {
      center: new Vector2(0, 0),
      halfSize: new Vector2(1, 1),
      ...options,
    };

    super(
      options,
      ColliderType.OBB,
      updateAABB,
      intersect,
    );
  }
}

type ColliderOptionsCircle = Expand<ColliderOptions & {
  center?: Vector2,
  radius?: number,
}>;
export type ColliderPropsCircle = Expand<ColliderProps & Required<ColliderOptionsCircle>>;

export class BehaviorColliderCircle extends BehaviorCollider<ColliderPropsCircle> {
  constructor(options: ColliderOptionsCircle) {
    const updateAABB = (obj: GameObject) => {
      let coll = <ColliderPropsCircle>obj.behaviorProps.collider;

      posC.copy(coll.center);
      if (obj.flipByDirX && obj.dir.x < 0) {
        posC.x *= -1;
      }
      posC.add(obj.rawWorldPos);

      // Set the world aabb
      posB.set(coll.radius, coll.radius);
      posA.copy(posB).negate();
      coll.aabb.set(posA, posB);
      coll.aabb.translate(posC);

      if (coll.boundsLine) {
        setCirclePoints(
          posC,
          coll.radius,
          circlePoints,
        )
        updateLineLoop(coll.boundsLine, circlePoints);
      }
      if (coll.aabbLine) {
        setAABBCorners(
          coll.aabb,
          cornersB,
        );
        updateLineLoop(coll.aabbLine, cornersB);
      }
    };
    const intersect = (objA: GameObject, objB: GameObject, thrust: Vector2) => {
      let collB = <ColliderPropsAABB>objB.behaviorProps.collider;
      let intersected = false;

      switch (collB.type) {
        case ColliderType.AABB:
          intersected = intersectAABB_Circle(objB, objA, thrust);
          thrust.negate();
        break;
        case ColliderType.OBB:
          intersected = intersectOBB_Circle(objB, objA, thrust);
          thrust.negate();
        break;
        case ColliderType.Circle:
          intersected = intersectCircle_Circle(objA, objB, thrust);
        break;
        case ColliderType.None:
        default:
          thrust.set(0, 0);
        break;
      }
      return intersected;
    };

    options = {
      center: new Vector2(0, 0),
      radius: 1,
      ...options,
    };

    super(
      options,
      ColliderType.Circle,
      updateAABB,
      intersect,
    );
  }
}

const thrust = new Vector2();
const collide = (state: GameState, objA: GameObject, objB: GameObject) => {
  const collA = <ColliderProps>objA.behaviorProps.collider;
  const collB = <ColliderProps>objB.behaviorProps.collider;

  if (collA.intersect(objA, objB, thrust)) {
    // Perform non-kinematic collisions
    if (!collA.isKinematic && !collB.isKinematic) {
      if (!collA.isStatic) {
        if (!collB.isStatic) {
          thrust.multiplyScalar(0.5);
          collA.offsetVelocity.add(thrust);
          collB.offsetVelocity.add(thrust.negate());
          thrust.negate();
        }
        else {
          collA.offsetVelocity.add(thrust);
        }
      }
      else
      if (!collB.isStatic) {
        collB.offsetVelocity.add(thrust.negate());
        thrust.negate();
      }
    }
    // Trigger any special collision logic
    collA.onCollision && collA.onCollision(state, objB, thrust.negate());
    collB.onCollision && collB.onCollision(state, objB, thrust.negate());
  }

}

export const processCollisions = (state: GameState) => {
  const perfStart = performance.now();

  const boxes = groupColliders.active.map(obj => {
    const coll = <ColliderProps>obj.behaviorProps.collider;
    coll.updateAABB(obj);

    // Return the aabb in array format for intersection tests
    return [
      coll.aabb.min.x,
      coll.aabb.min.y,
      coll.aabb.max.x,
      coll.aabb.max.y,
    ];
  });

  // Identify active collider intersections
  const intersects = boxIntersect(boxes);

  // Process active collider intersections
  for (let index = 0; index < intersects.length; ++index) {
    const [
      indexA,
      indexB,
    ] = intersects[index];

    const objA = groupColliders.active[indexA];
    const objB = groupColliders.active[indexB];
    const collA = <ColliderProps>objA.behaviorProps.collider;
    const collB = <ColliderProps>objB.behaviorProps.collider;

    if ((CollisionMatrix[collA.layer] & collB.layer) !== 0) {
      collide(state, objA, objB);
    }
    else
    if ((CollisionMatrix[collB.layer] & collA.layer) !== 0) {
      collide(state, objB, objA);
    }
  }

  // Process active vs static collider intersections
  for (let indexActive = 0; indexActive < groupColliders.active.length; ++indexActive) {
    const objA = groupColliders.active[indexActive];
    const collA = <ColliderProps>objA.behaviorProps.collider;

    const staticObjs = groupColliders.static.getCulledItems(collA.aabb);
    for (let indexStatic = 0; indexStatic < staticObjs.length; ++indexStatic) {
      const objB = staticObjs[indexStatic];
      const collB = <ColliderProps>objB.behaviorProps.collider;
    
      if ((CollisionMatrix[collA.layer] & collB.layer) !== 0) {
        collide(state, objA, objB);
      }
      else
      if ((CollisionMatrix[collB.layer] & collA.layer) !== 0) {
        collide(state, objB, objA);
      }
    }
  }

  // Update the position of all active colliders
  for (let index = 0; index < groupColliders.active.length; ++index) {
    const obj = groupColliders.active[index];
    const coll = <ColliderProps>obj.behaviorProps.collider;

    obj.rawPos.add(coll.offsetVelocity).add(coll.knockbackVelocity);

    obj.updateMatrixWorld(true);

    const knockbackDampening = coll.knockbackDampening;

    // Reset velocity
    coll.offsetVelocity.set(0, 0);
    coll.knockbackVelocity.x = Math.max(coll.knockbackVelocity.x - knockbackDampening, 0);
    coll.knockbackVelocity.y = Math.max(coll.knockbackVelocity.y - knockbackDampening, 0);
  }

  const perfEnd = performance.now();
  state.perfAddRecord('process collisions', perfEnd - perfStart);
}
