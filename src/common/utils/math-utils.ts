import { Vector2 } from 'three';

export const plusOrMinus = (val: number, includeZero = true) => {
  return (
    val > 0 ? '+' :
    val < 0 ? '-' :
    includeZero ? '+' : ''
  );
}

// Smoothly approaches 1, but never equals until rounding errors, regardless of speed. Ranges from 0-1.
//   Source: https://lisyarus.github.io/blog/posts/exponential-smoothing.html#section-differential-equations
export const smoothExpUnit = (speed: number, deltaInterp: number) => {
  return 1 - Math.exp(-speed * deltaInterp);
}

// Smoothly approaches target, but never equals until rounding errors, regardless of speed.
//   Source: https://lisyarus.github.io/blog/posts/exponential-smoothing.html#section-differential-equations
export const smoothExpVec = (pos: Vector2, target: Vector2, speed: number, deltaTime: number) => {
  return pos.lerpVectors(target, pos, Math.exp(-speed * deltaTime));
}