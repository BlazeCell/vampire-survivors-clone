import { Vector2 } from 'three';

const tempA = new Vector2();
const tempB = new Vector2();

export const line_closestInterp = (
  start: Vector2,
  end: Vector2,
  point: Vector2,
) => {
  tempA.copy(end).sub(start);
  tempB.copy(start).sub(point);
  const interp = tempA.dot(tempB) / tempA.dot(tempA);
  return -interp;
}