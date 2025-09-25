import { H_PI, PI } from 'src/common/utils/three-utils';
import {
  AlwaysDepth,
  BufferGeometry,
  Float32BufferAttribute,
  GLSL3,
  Mesh,
  RawShaderMaterial
} from 'three';

export class PointLightFalloffMesh extends Mesh {
  public needsDraw = true;

  constructor() {
    const geometry = new BufferGeometry();

    // NOTE: Fullscreen triangle is slightly more performant (5%-10%) 
    //   than fullscreen qaud, and it avoids diagonal overshading
    //   https://github.com/mrdoob/three.js/pull/21358
    geometry.setAttribute('position', new Float32BufferAttribute([
      -1,  3, 0,
      -1, -1, 0,
       3, -1, 0,
    ], 3));
    // UV values will range from -1, -1 to 1, 1 in viewable rectangle
    geometry.setAttribute('uv', new Float32BufferAttribute([
      -1, 3,
      -1, -1,
      3, -1,
    ], 2));

    const material = new RawShaderMaterial({
      name: 'Point Light Falloff Mesh',
      glslVersion: GLSL3,
      transparent: false,
      depthFunc: AlwaysDepth,
      depthTest: false,
      depthWrite: false,
    });

    super(geometry, material);

    this.frustumCulled = false;

    const load = async () => {
      material.vertexShader = /* glsl */`
precision mediump float;

in vec3 position;
in vec2 uv;

out vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;
      material.fragmentShader = /* glsl */`
precision mediump float;

#define H_PI ${H_PI}

in vec2 vUv;

out vec4 fragColor;

mat3 axisRot(vec3 axis, float angle) {
  float rCos = cos(angle);
  float rSin = sin(angle);
  float iCos = 1.0 - rCos;

  float x = axis.x;
  float y = axis.y;
  float z = axis.z;
  float xx = x * x;
  float xy = x * y;
  float xz = x * z;
  float yy = y * y;
  float yz = y * z;
  float zz = z * z;

  mat3 rot = mat3(
    rCos + xx * iCos,      xy * iCos - z * rSin,  xz * iCos + y * rSin,
    xy * iCos + z * rSin,  rCos + yy * iCos,      yz * iCos - x * rSin,
    xz * iCos - y * rSin,  yz * iCos + x * rSin,  rCos + zz * iCos
  );

  return rot;
}

void main() {
  float radiusSq = vUv.x * vUv.x + vUv.y * vUv.y;
  if (radiusSq > 1.0) {
    discard;
    return;
  }

  float dist = sqrt(radiusSq);
  float iDist = 1.0 - dist;

  vec3 dir = vec3(vUv / dist, 0.0);
  vec3 axis = vec3(
    dir.y,
    -dir.x,
    0.0
  );
  
  mat3 rot = axisRot(axis, H_PI * iDist);
  // mat3 rot = axisRot(axis, mix(H_PI * -0.1, H_PI, iDist));
  // mat3 rot = axisRot(axis, mix(H_PI * -0.2, H_PI, iDist));
  // mat3 rot = axisRot(axis, mix(H_PI * -0.3, H_PI, iDist));
  // mat3 rot = axisRot(axis, mix(H_PI * -0.5, H_PI, iDist));
  // mat3 rot = axisRot(axis, mix(-H_PI, H_PI, iDist));
  dir = rot * dir;

  

  fragColor.xyz = (dir + 1.0) * 0.5;
  fragColor.w = iDist;

  // NOTE: old cosine falloff function for reference
  // fragColor.rgb = vec3((1.0 + cos(PI * sqrt(radiusSq))) * 0.5);
}
`;
      material.needsUpdate = true;
    }
    load();
  }
}

export const pointLightFalloffMesh = new PointLightFalloffMesh();