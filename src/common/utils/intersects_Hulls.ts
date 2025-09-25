import { Vector2 } from 'three';

const normal = new Vector2();
const rangeA = new Vector2();
const rangeB = new Vector2();

export const isPointWithinHull = (point: Vector2, hull: Vector2[]) => {
  return hullsIntersect(hull, [point]);
}

export const getOverlapingPointsWithinHulls = (
  hullA: Vector2[],
  hullB: Vector2[],
  overlapsA: Vector2[],
  overlapsB: Vector2[],
) => {
  overlapsA.splice(0, overlapsA.length);
  overlapsB.splice(0, overlapsB.length);
  for (let index = 0; index < hullA.length; ++index) {
    let point = hullA[index];
    if (hullsIntersect(hullB, [point])) {
      overlapsA.push(point);
    }
  }
  for (let index = 0; index < hullB.length; ++index) {
    let point = hullB[index];
    if (hullsIntersect(hullA, [point])) {
      overlapsB.push(point);
    }
  }
  return !!(overlapsA.length + overlapsB.length);
}

// NOTE: Hulls are assumed to be convex
export const hullsIntersect = (hullA: Vector2[], hullB: Vector2[]) => {
  for (let index = 0; index < hullA.length; ++index) {
    normal
      .subVectors(
        hullA[index],
        hullA[(index + 1) % hullA.length]
      )
      .normalize();
    testSAT(normal, hullA, rangeA);
    testSAT(normal, hullB, rangeB);
    if(!rangesOverlap(rangeA, rangeB)) {
      return false;
    }
  }

  return true;
}

const testSAT = (axis: Vector2, points: Vector2[], range: Vector2) => {
  range.set(
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
  );
  for(let index = 0 ; index < points.length; ++index) {
    // just dot it to get the min/max along this axis.
    let interp = points[index].dot(axis) ;
    if (interp < range.x) {
      range.x = interp;
    }
    if (interp > range.y) {
      range.y = interp;
    }
  }
}

const rangesOverlap = (rangeA: Vector2, rangeB: Vector2) => {
  return (
    withinRange(rangeB.x, rangeA.x, rangeA.y) ||
    withinRange(rangeA.x, rangeB.x, rangeB.y)
  );
}

const withinRange = (val: number, min: number, max: number) => {
  return (
    min < val &&
    val < max
  );
}
