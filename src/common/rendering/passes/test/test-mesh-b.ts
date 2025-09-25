import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { Vec4 } from 'src/common/utils/three-utils';
import {
  AlwaysDepth,
  BufferAttribute,
  Float32BufferAttribute,
  GLSL3,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  RawShaderMaterial
} from 'three';

export class TestMeshB extends InstancedMesh {
  maxCount: number;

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

    const colorArray = new Float32Array(
      new Array(maxCount).fill(0).flatMap(() => ([0.0, 0.0, 0.0, 0.0]))
    );
    geometry.setAttribute('color', new InstancedBufferAttribute( colorArray, 4 ));

    const material = new RawShaderMaterial({
      name: 'Test Mesh B',
      glslVersion: GLSL3,
      transparent: false,
      depthFunc: AlwaysDepth,
      depthTest: false,
      depthWrite: false,
      // blending: AdditiveBlending,
      uniforms: {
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
in vec4 color;

flat out int vLayerIndex;
out vec4 vColor;

void main() {
  vec2 uv = position.xy;
  // vUv = uv;
  vLayerIndex = gl_InstanceID;
  vColor = color;
  // vec2 vert = (uv - 0.5) * 2.0;
  // vert *= 100.0;
  // vec4 screenPos = projectionMatrix * modelViewMatrix * vec4(vert, 0.0, 1.0);
  // gl_Position = screenPos;
  gl_Position = vec4((uv - 0.5) * 2.0, 0.0, 1.0);
}
`;
      material.fragmentShader = /* glsl */`
precision mediump float;

flat in int vLayerIndex;
in vec4 vColor;

// out vec4 fragColor;
layout(location = 0) out vec4 fragColor[4];

void main() {
  // switch (vLayerIndex) {
  //   case 0:
  //     fragColor[0] = vColor;
  //   break;
  //   case 1:
  //     fragColor[1] = vColor;
  //   break;
  //   case 2:
  //     fragColor[2] = vColor;
  //   break;
  //   case 3:
  //     fragColor[3] = vColor;
  //   break;
  // }
  // if (vLayerIndex == 0) {
  //   fragColor[0] = vColor;
  // }
  // else {
  //   fragColor[1] = vColor;
  // }
  fragColor[0] = vec4(1.0, 0.0, 0.0, 1.0);
  fragColor[1] = vec4(0.0, 1.0, 0.0, 1.0);
  fragColor[2] = vec4(0.0, 0.0, 1.0, 1.0);
  fragColor[3] = vec4(1.0, 0.0, 1.0, 1.0);
}
`;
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
      color,
    } = <{ [name: string]: BufferAttribute }>this.geometry.attributes;

    const colorArray = <Float32Array>color.array;

    const colorList: Vec4[] = [
      Vec4(1, 0, 0, 1),
      Vec4(0, 1, 0, 1),
      Vec4(0, 0, 1, 1),
      Vec4(1, 0, 1, 1),
    ]

    colorList.forEach((_color, index) => {
      colorArray[index * color.itemSize + 0] = _color.x;
      colorArray[index * color.itemSize + 1] = _color.y;
      colorArray[index * color.itemSize + 2] = _color.z;
      colorArray[index * color.itemSize + 3] = _color.w;
    });

    if (colorList.length < this.count) {
      colorArray.fill(0, colorList.length * color.itemSize, this.count * color.itemSize);
    }
    this.count = colorList.length;

    color.needsUpdate = true;
  }
}

export const testMeshB = new TestMeshB();