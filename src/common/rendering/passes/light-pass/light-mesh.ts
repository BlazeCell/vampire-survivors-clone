import { MAX_LIGHTS, RENDER_HEIGHT, RENDER_WiDTH } from 'src/common/constants';
import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { swapRemoveAtAndGetNew } from 'src/common/utils/array-utils';
import { PI, TAU } from 'src/common/utils/three-utils';
import { DirLightProps } from 'src/state/behaviors/behavior-dir-light';
import { PointLightProps } from 'src/state/behaviors/behavior-point-light';
import { groupDirLights, groupPointLights } from 'src/state/state-groups';
import {
  AdditiveBlending,
  AlwaysDepth,
  Box2,
  BufferAttribute,
  Float32BufferAttribute,
  FloatType,
  GLSL3,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  NearestFilter,
  RawShaderMaterial,
  RedFormat,
  RGBAFormat,
  UnsignedByteType,
  Vector2,
  Vector3,
  WebGLArrayRenderTarget,
  WebGLRenderTarget
} from 'three';
import { DEG2RAD } from 'three/src/math/MathUtils';

const pos2 = new Vector2();
const dir3 = new Vector3();
const axis3 = new Vector3();

export class LightMesh extends InstancedMesh {
  maxCount: number;

  public rtDirWithFalloffAtlas: WebGLRenderTarget;
  public rtShadowAtlas: WebGLRenderTarget;
  public rtNormal: WebGLRenderTarget;

  constructor(maxCount: number = MAX_LIGHTS) {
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

    const rangeArray = new Float32Array(
      new Array(maxCount).fill(0).flatMap(() => ([0.0]))
    );
    geometry.setAttribute('range', new InstancedBufferAttribute( rangeArray, 1 ));

    const colorArray = new Float32Array(
      new Array(maxCount).fill(0).flatMap(() => ([0.0, 0.0, 0.0]))
    );
    geometry.setAttribute('color', new InstancedBufferAttribute( colorArray, 3 ));

    const intensityArray = new Float32Array(
      new Array(maxCount).fill(0).flatMap(() => ([0.0]))
    );
    geometry.setAttribute('intensity', new InstancedBufferAttribute( intensityArray, 1 ));

    const dirArray = new Float32Array(
      new Array(maxCount).fill(0).flatMap(() => ([1.0, 1.0]))
    );
    geometry.setAttribute('dir', new InstancedBufferAttribute( dirArray, 3 ));

    const lightFalloffIndexArray = new Int32Array(
      new Array(maxCount).fill(0).flatMap(() => ([0]))
    )
    geometry.setAttribute('lightFalloffIndex', new InstancedBufferAttribute( lightFalloffIndexArray, 1 ));

    const material = new RawShaderMaterial({
      name: 'Light Mesh',
      glslVersion: GLSL3,
      transparent: false,
      depthFunc: AlwaysDepth,
      depthTest: false,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        tFalloffAtlas: { value: null },
        tShadowAtlas: { value: null },
        tNormal: { value: null },
      },
    });

    super(geometry, material, maxCount);

    this.maxCount = maxCount;
    this.frustumCulled = false;

    const load = async () => {
      material.vertexShader = /* glsl */`
precision mediump float;

// uniform mat4 modelViewMatrix;
uniform mat4 modelMatrix;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;

in vec3 position;
in vec2 pos;
in float range;
in vec3 color;
in float intensity;
in vec3 dir;
in int lightFalloffIndex;

out vec3 vFalloffUv;
out vec3 vShadowUv;
out float vRange;
out vec3 vColor;
out float vIntensity;
out vec3 vFixedDir;
out vec2 vPos;

void main() {
  if (intensity == 0.0) {
    // Degenerate the geometry into a single point
    gl_Position = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }
  vRange = floor(range * 2.0);
  vColor = color;
  vIntensity = intensity;
  vec2 uv = position.xy;
  vec2 vert = (uv - 0.5) * 2.0;
  vFixedDir = dir;
  vFalloffUv = vec3(uv, float(lightFalloffIndex));
  vec4 worldPos = (modelMatrix * vec4(pos + vert * range, 0.0, 1.0));
  vPos = worldPos.xy;
  vec4 screenPos = projectionMatrix * viewMatrix * worldPos;
  vec2 screenUv = (screenPos.xy * 0.5) + 0.5;
  vShadowUv = vec3(screenUv, float(gl_InstanceID));
  gl_Position = screenPos;
  // gl_Position = vec4(vert, 0.0, 1.0);
}
`;
      material.fragmentShader = /* glsl */`
precision mediump float;
precision mediump sampler2DArray;

#define PI ${PI}

uniform sampler2DArray tShadowAtlas;
uniform sampler2DArray tFalloffAtlas;
uniform sampler2D tNormal;

in vec3 vFalloffUv;
in vec3 vShadowUv;
in float vRange;
in vec3 vColor;
in float vIntensity;
in vec3 vFixedDir;
in vec2 vPos;

out vec4 fragColor;

const float[21] ditherBands = float[](
  0.4, // 0.0
  0.4, // 0.05
  0.4, // 0.1
  0.4, // 0.15
  0.4, // 0.2
  0.4, // 0.25
  0.2, // 0.3
  0.2, // 0.35
  0.2, // 0.4
  0.2, // 0.45
  0.2, // 0.5
  0.0, // 0.55
  0.0, // 0.6
  0.0, // 0.65
  0.0, // 0.7
  0.0, // 0.75
  0.0, // 0.8
  0.0, // 0.85
  0.0, // 0.9
  0.0, // 0.95
  0.0  // 1.0
);

void main() {
  vec4 dirWithFalloff = texture(tFalloffAtlas, vFalloffUv);
  if (dirWithFalloff.w == 0.0) {
    discard;
    return;
  }

  float shadow = texture(tShadowAtlas, vShadowUv).r;
  if (shadow < 0.001) {
    discard;
    return;
  }

  vec4 normal = texture(tNormal, vShadowUv.xy);
  if (normal.a < 0.001) {
    discard;
    return;
  }

  normal.xyz = (normal.xyz - 0.5) * 2.0;
  vec3 texDir = (dirWithFalloff.xyz - 0.5) * 2.0; 
  vec3 dir = -(vFixedDir * texDir);
  float illum = max(dot(normal.xyz, dir), 0.0);

  int indexBand = int(dirWithFalloff.w * 20.0);
  float band = ditherBands[indexBand];

  vec2 pixelUv = vPos;
  float blit = mod(floor(pixelUv.x) + floor(pixelUv.y), 2.0);
  float dither = (1.0 - band) + band * blit;

  // fragColor.rgb = vColor * shadow * vIntensity * illum * dither;
  fragColor.rgb = vColor * shadow * vIntensity * dither;
  fragColor.a = 1.0;
}
`;
      this.rtDirWithFalloffAtlas = new WebGLArrayRenderTarget(
        1024,
        1024,
        2,
        {
          format: RGBAFormat,
          type: FloatType,
          minFilter: NearestFilter,
          magFilter: NearestFilter,
        },
      );
      this.rtDirWithFalloffAtlas.texture.needsUpdate = true;
      material.uniforms.tFalloffAtlas.value = this.rtDirWithFalloffAtlas.texture;

      this.rtShadowAtlas = new WebGLArrayRenderTarget(
        RENDER_WiDTH,
        RENDER_HEIGHT,
        MAX_LIGHTS,
        {
          format: RedFormat,
          type: UnsignedByteType,
          minFilter: NearestFilter,
          magFilter: NearestFilter,
        },
      );
      this.rtShadowAtlas.texture.needsUpdate = true;
      material.uniforms.tShadowAtlas.value = this.rtShadowAtlas.texture;

      this.rtNormal = new WebGLRenderTarget(
        RENDER_WiDTH,
        RENDER_HEIGHT,
        {
          format: RGBAFormat,
          type: UnsignedByteType,
          minFilter: NearestFilter,
          magFilter: NearestFilter,
        },
      );
      this.rtNormal.texture.needsUpdate = true;
      material.uniforms.tNormal.value = this.rtNormal.texture;

      material.needsUpdate = true;
    }
    load();
  }

  registerDirLight(object: GameObject, state: GameState) {
    const light = <DirLightProps>object.behaviorProps.dirLight;
    light.index = groupDirLights.list.length;
    groupDirLights.list.push(object);
  }

  unregisterDirLight(object: GameObject, state: GameState) {
    const light = <DirLightProps>object.behaviorProps.dirLight;
    const swapObj = swapRemoveAtAndGetNew(groupDirLights.list, light.index);
    (<DirLightProps>swapObj.behaviorProps.dirLight).index = light.index;
    light.index = -1;
  }

  registerPointLight(object: GameObject, state: GameState) {
    const light = <PointLightProps>object.behaviorProps.pointLight;
    light.index = groupPointLights.list.length;
    groupPointLights.list.push(object);
  }

  unregisterPointLight(object: GameObject, state: GameState) {
    const light = <PointLightProps>object.behaviorProps.pointLight;
    const swapObj = swapRemoveAtAndGetNew(groupPointLights.list, light.index);
    (<PointLightProps>swapObj.behaviorProps.pointLight).index = light.index;
    light.index = -1;
  }

  updateAttributesWithLights(camBox: Box2, pointLightObjs: GameObject[]) {
    const {
      pos,
      range,
      color,
      intensity,
      dir,
      lightFalloffIndex,
    } = <{ [name: string]: BufferAttribute }>this.geometry.attributes;

    const posArray = <Float32Array>pos.array;
    const rangeArray = <Float32Array>range.array;
    const colorArray = <Float32Array>color.array;
    const intensityArray = <Float32Array>intensity.array;
    const dirArray = <Float32Array>dir.array;
    const lightFalloffIndexArray = <Int32Array>lightFalloffIndex.array;

    camBox.getSize(pos2);
    const camRange = Math.max(pos2.x, pos2.y) * 0.5;
    camBox.getCenter(pos2);

    let countAttr = 0;
    for (let index = 0; index < groupDirLights.list.length; ++index, ++countAttr) {
      const obj = groupDirLights.list[index];
      const light = <DirLightProps>obj.behaviorProps.dirLight;

      posArray[countAttr * pos.itemSize + 0] = pos2.x;
      posArray[countAttr * pos.itemSize + 1] = pos2.y;

      rangeArray[countAttr * range.itemSize + 0] = camRange;

      colorArray[countAttr * color.itemSize + 0] = light.color.x;
      colorArray[countAttr * color.itemSize + 1] = light.color.y;
      colorArray[countAttr * color.itemSize + 2] = light.color.z;

      intensityArray[countAttr * intensity.itemSize + 0] = light.intensity;

      dir3.set(
        Math.sin(TAU * obj.angleInterp),
        Math.cos(TAU * obj.angleInterp),
        0
      );
      axis3.set(
        -dir3.y,
        dir3.x,
        0
      );
      dir3.applyAxisAngle(axis3, 60 * DEG2RAD);

      dirArray[countAttr * dir.itemSize + 0] = dir3.x;
      dirArray[countAttr * dir.itemSize + 1] = dir3.y;
      dirArray[countAttr * dir.itemSize + 2] = dir3.z;

      dir3.multiplyScalar(-1);
      axis3.set(0, 0, 1);
      const dot = dir3.dot(axis3);

      lightFalloffIndexArray[countAttr * lightFalloffIndex.itemSize + 0] = 0;
    }
    
    for (let index = 0; index < pointLightObjs.length; ++index, ++countAttr) {
      const obj = pointLightObjs[index];
      const light = <PointLightProps>obj.behaviorProps.pointLight;
      posArray[countAttr * pos.itemSize + 0] = obj.worldPos.x;
      posArray[countAttr * pos.itemSize + 1] = obj.worldPos.y;

      rangeArray[countAttr * range.itemSize + 0] = light.range;

      colorArray[countAttr * color.itemSize + 0] = light.color.x;
      colorArray[countAttr * color.itemSize + 1] = light.color.y;
      colorArray[countAttr * color.itemSize + 2] = light.color.z;

      intensityArray[countAttr * intensity.itemSize + 0] = light.intensity;

      dirArray[countAttr * dir.itemSize + 0] = 1;
      dirArray[countAttr * dir.itemSize + 1] = 1;
      dirArray[countAttr * dir.itemSize + 2] = 1;

      lightFalloffIndexArray[countAttr * lightFalloffIndex.itemSize + 0] = 1;
    }

    if (countAttr < this.count) {
      posArray.fill(               0, countAttr * pos.itemSize,               this.count * pos.itemSize);
      rangeArray.fill(             0, countAttr * range.itemSize,             this.count * range.itemSize);
      colorArray.fill(             0, countAttr * color.itemSize,             this.count * color.itemSize);
      intensityArray.fill(         0, countAttr * intensity.itemSize,         this.count * intensity.itemSize);
      dirArray.fill(               1, countAttr * dir.itemSize,               this.count * dir.itemSize);
      lightFalloffIndexArray.fill( 0, countAttr * lightFalloffIndex.itemSize, this.count * lightFalloffIndex.itemSize);
    }
    this.count = Math.min(countAttr, this.maxCount);

    pos.needsUpdate = true;
    range.needsUpdate = true;
    color.needsUpdate = true;
    intensity.needsUpdate = true;
    dir.needsUpdate = true;
    lightFalloffIndex.needsUpdate = true;
  }

  dispose(): this {
    this.rtDirWithFalloffAtlas.dispose();
    this.rtShadowAtlas.dispose();
    this.rtNormal.dispose();

    return this;
  }
}

export const lightMesh = new LightMesh();