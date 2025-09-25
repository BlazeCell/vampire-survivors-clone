import { RENDER_HEIGHT, RENDER_WiDTH } from 'src/common/constants';
import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { Vec2 } from 'src/common/utils/three-utils';
import {
  AlwaysDepth,
  BufferAttribute,
  Float32BufferAttribute,
  GLSL3,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  NearestFilter,
  RawShaderMaterial,
  RedFormat,
  RGBAFormat,
  UnsignedByteType,
  WebGLArrayRenderTarget,
  WebGLRenderTarget
} from 'three';

export class TestMeshA extends InstancedMesh {
  maxCount: number;

  public rtColorAtlas: WebGLRenderTarget;

  constructor(maxCount: number = 1024) {
    const geometry = new InstancedBufferGeometry();
    geometry.instanceCount = maxCount;

    geometry.setAttribute('position', new Float32BufferAttribute([
      0.0, 0.0, 0.0,
      1.0, 0.0, 0.0,
      0.0, 1.0, 0.0,

      0.0, 1.0, 0.0,
      1.0, 0.0, 0.0,
      1.0, 1.0, 0.0,
    ], 3));

    const posArray = new Float32Array(
      new Array(maxCount).fill(0).flatMap(() => ([0.0, 0.0]))
    );
    geometry.setAttribute('pos', new InstancedBufferAttribute( posArray, 2 ));

    const material = new RawShaderMaterial({
      name: 'Test Mesh A',
      glslVersion: GLSL3,
      transparent: false,
      depthFunc: AlwaysDepth,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tColorAtlas: { value: null },
        tColor0: { value: null },
      },
    });

    super(geometry, material, maxCount);

    this.maxCount = maxCount;
    this.frustumCulled = false;

    const load = async () => {
      material.vertexShader = /* glsl */`
precision mediump float;

uniform mat4 modelViewMatrix;
// uniform mat4 modelMatrix;
// uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;

in vec3 position;
in vec2 pos;

out vec3 vUv;

void main() {
  vec2 uv = position.xy;
  vUv = vec3(uv, gl_InstanceID);
  // vUv = vec3(uv, 0.0);
  vec2 vert = (uv - 0.5) * 2.0;
  vert *= 100.0;
  vec4 screenPos = projectionMatrix * modelViewMatrix * vec4(pos + vert, 0.0, 1.0);
  gl_Position = screenPos;
}
`;
      material.fragmentShader = /* glsl */`
precision mediump float;
precision mediump sampler2D;
precision mediump sampler2DArray;
precision mediump sampler3D;

// uniform sampler2DArray tColorAtlas;
uniform sampler3D tColorAtlas;
uniform sampler2D tColor0;

in vec3 vUv;

out vec4 fragColor;

void main() {
  // vec4 color = texture(tColorAtlas, vUv);
  vec4 color = texture(tColorAtlas, vec3(vUv.xy, 0.0));
  // vec4 color = texture(tColor0, vUv.xy);
  fragColor = color;
}
`;
      // this.rtColorAtlas = new WebGLArrayRenderTarget(
      //   RENDER_WIDTH,
      //   RENDER_HEIGHT,
      //   // 1024,
      //   4,
      //   {
      //     format: RedFormat,
      //     type: UnsignedByteType,
      //     minFilter: NearestFilter,
      //     magFilter: NearestFilter,
      //     count: 4,
      //   },
      // );

      
      this.rtColorAtlas = new WebGLRenderTarget(
        RENDER_WiDTH,
        RENDER_HEIGHT,
        {
          format: RGBAFormat,
          type: UnsignedByteType,
          minFilter: NearestFilter,
          magFilter: NearestFilter,
          count: 4,
        },
      );
      this.rtColorAtlas.texture.needsUpdate = true;
      material.uniforms.tColorAtlas.value = this.rtColorAtlas.textures;
      material.uniforms.tColor0.value = this.rtColorAtlas.textures[0];

      material.needsUpdate = true;
    }
    load();
  }

  compose(object: GameObject, state: GameState) {
    // TODO: register light
  }
  reclaim(object: GameObject, state: GameState) {
    // TODO: unregister light
  }

  updateAttributes() {
    const {
      pos,
    } = <{ [name: string]: BufferAttribute }>this.geometry.attributes;

    const posArray = <Float32Array>pos.array;

    const posList: Vec2[] = [
      Vec2(200, 0),
      Vec2(200, 300),
      Vec2(500, 300),
      Vec2(500, 0),
    ]

    posList.forEach((_pos, index) => {
      posArray[index * pos.itemSize + 0] = _pos.x;
      posArray[index * pos.itemSize + 1] = _pos.y;
    });

    if (posList.length < this.count) {
      posArray.fill(0, posList.length * pos.itemSize, this.count * pos.itemSize);
    }
    this.count = posList.length;

    pos.needsUpdate = true;
  }

  dispose(): this {
    this.rtColorAtlas.dispose();

    return this;
  }
}

export const testMeshA = new TestMeshA();