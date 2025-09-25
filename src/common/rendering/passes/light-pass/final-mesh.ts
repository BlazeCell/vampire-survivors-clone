import { RENDER_HEIGHT, RENDER_WiDTH } from 'src/common/constants';
import {
  BufferGeometry,
  Float32BufferAttribute,
  GLSL3,
  Mesh,
  NearestFilter,
  RawShaderMaterial,
  RGBAFormat,
  UnsignedByteType,
  WebGLRenderTarget
} from 'three';

export class FinalMesh extends Mesh {
  public rtFinal: WebGLRenderTarget;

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
    // UV values will range from 0, 0 to 1, 1 in viewable rectangle
    geometry.setAttribute('uv', new Float32BufferAttribute([
      0, 2,
      0, 0,
      2, 0,
    ], 2));

    const material = new RawShaderMaterial({
      name: 'Final Mesh',
      glslVersion: GLSL3,
      transparent: true,
      uniforms: {
        tFinal: { value: null },
      }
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
precision mediump sampler2D;

in vec2 vUv;

uniform sampler2D tFinal;

out vec4 fragColor;

void main() {
  fragColor = texture(tFinal, vUv);
}
`;
      this.rtFinal = new WebGLRenderTarget(
        RENDER_WiDTH,
        RENDER_HEIGHT,
        {
          format: RGBAFormat,
          type: UnsignedByteType,
          minFilter: NearestFilter,
          magFilter: NearestFilter,
        },
      );
      this.rtFinal.texture.needsUpdate = true;
      material.uniforms.tFinal.value = this.rtFinal.texture;

      material.needsUpdate = true;
    }
    load();
  }
}

export const finalMesh = new FinalMesh();