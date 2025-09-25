import {
  AlwaysDepth,
  BufferGeometry,
  Float32BufferAttribute,
  GLSL3,
  Mesh,
  RawShaderMaterial
} from 'three';

export class DirLightFalloffMesh extends Mesh {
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

void main() {
  gl_Position = vec4(position, 1.0);
}
`;
      material.fragmentShader = /* glsl */`
precision mediump float;

out vec4 fragColor;

void main() {
  fragColor.rgba = vec4(1.0);
}
`;
      material.needsUpdate = true;
    }
    load();
  }
}

export const dirLightFalloffMesh = new DirLightFalloffMesh();