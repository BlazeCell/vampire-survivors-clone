import { MAX_SHADOWS } from 'src/common/constants';
import { GameObject } from 'src/common/game/game-object';
import { shaderSnippetSpriteAtlasFrames } from 'src/common/rendering/passes/light-pass/shader-snippet-sprite-atlas-frames';
import { box2ExpandByScaleneVector, TAU, Vec2 } from 'src/common/utils/three-utils';
import { spriteAtlas } from 'src/data/generated/sprite-atlas';
import { PointLightProps } from 'src/state/behaviors/behavior-point-light';
import { SpriteInstanceProps } from 'src/state/behaviors/behavior-sprite-instance';
import { groupShadowCasters } from 'src/state/state-groups';
import {
  AlwaysDepth,
  Box2,
  BufferAttribute,
  DoubleSide,
  Float32BufferAttribute,
  GLSL3,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  NoBlending,
  RawShaderMaterial,
  Vector2
} from 'three';

const pos2 = new Vector2();
const box2 = new Box2();

export class ShadowMesh extends InstancedMesh {
  maxCount: number;
  matShadow: RawShaderMaterial;
  matBump: RawShaderMaterial;

  constructor(maxCount: number = MAX_SHADOWS) {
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

    const frameIndexArray = new Int32Array(
      new Array(maxCount).fill(0).flatMap(() => ([0]))
    );
    geometry.setAttribute('frameIndex', new InstancedBufferAttribute( frameIndexArray, 1 ));

    const worldPosArray = new Float32Array(
      new Array(maxCount).fill(0).flatMap(() => ([0.0, 0.0]))
    );
    geometry.setAttribute('worldPos', new InstancedBufferAttribute( worldPosArray, 2 ));

    const pivotArray = new Float32Array(
      new Array(maxCount).fill(0).flatMap(() => ([0.5, 0.5]))
    );
    geometry.setAttribute('pivot', new InstancedBufferAttribute( pivotArray, 2 ));

    const posOffsetArray = new Float32Array(
      new Array(maxCount).fill(0).flatMap(() => ([0.0, 0.0]))
    );
    geometry.setAttribute('posOffset', new InstancedBufferAttribute( posOffsetArray, 2 ));

    const angleInterpArray = new Float32Array(
      new Array(maxCount).fill(0).flatMap(() => ([0.0]))
    );
    geometry.setAttribute('angleInterp', new InstancedBufferAttribute( angleInterpArray, 1 ));

    const scaleArray = new Float32Array(
      new Array(maxCount).fill(0).flatMap(() => ([1.0, 1.0]))
    );
    geometry.setAttribute('scale', new InstancedBufferAttribute( scaleArray, 2 ));

    const lightDirArray = new Float32Array(
      new Array(maxCount).fill(0).flatMap(() => ([0.0, 0.0]))
    );
    geometry.setAttribute('lightDir', new InstancedBufferAttribute( lightDirArray, 2 ));

    const material = new RawShaderMaterial({
      name: 'Shadow Mesh - Shadow',
      glslVersion: GLSL3,
      side: DoubleSide,
      transparent: false,
      depthFunc: AlwaysDepth,
      depthTest: false,
      depthWrite: false,
      blending: NoBlending,
      uniforms: {
        tSpriteAtlas: { value: null },
        lightPos: { value: null },
      },
    });

    super(geometry, material, maxCount);

    this.matShadow = material;

    this.maxCount = maxCount;
    this.frustumCulled = false;

    const load = async () => {
      await spriteAtlas.untilLoaded;
      
      this.matShadow.vertexShader = /* glsl */`
precision mediump float;
#define TAU ${TAU}

${shaderSnippetSpriteAtlasFrames(spriteAtlas)}

uniform mat4 modelViewMatrix;
// uniform mat4 modelMatrix;
// uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;

uniform vec2 lightPos;

in int frameIndex;
in vec3 position;
in vec2 worldPos;
in vec2 pivot;
in vec2 posOffset;
in float angleInterp;
in vec2 scale;
in vec2 lightDir;

out vec3 vUv;

//
// matShadow.vertexShader
//
void main() {
  if (frameIndex < 0) {
    // Degenerate the geometry into a single point
    gl_Position = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }
  Frame frame = frames[frameIndex];

  vec2 uv = position.xy;
  float rotCos = cos(TAU * angleInterp);
  float rotSin = sin(TAU * angleInterp);
  // float skewX = normalize(scale.x) * lightDir.x;
  float skewX = (scale.x < 0.0 ? -lightDir.x : lightDir.x);

  mat2 rot = mat2(
     rotCos, rotSin,
    -rotSin + skewX, rotCos
  );
  vec2 vert = (uv - pivot) * frame.size;
  vert = rot * vert;
  vert.y *= (0.95 * lightDir.y) - (-0.05 * normalize(lightDir.y));
  // vert.y *= (lightDir.y < 0.0 ? -0.05 : 0.05) + (lightDir.y * 0.95);
  vert += posOffset;
  vert *= scale;
  vert += worldPos;

  vUv = vec3(frame.uvPos.xy + uv * frame.uvSize, frame.uvPos.z);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(vert, 0.0, 1.0);
}
`;
      this.matShadow.fragmentShader = /* glsl */`
precision mediump float;
precision mediump sampler2DArray;

const vec3 ZERO_3 = vec3(0.0);

uniform sampler2DArray tSpriteAtlas;

in vec3 vUv;

layout(location = 0) out vec4 fragColor;

//
// matShadow.fragmentShader
//
void main() {
  vec4 texel = texture(tSpriteAtlas, vUv);
  if (texel.a < 0.001) {
    discard;
    return;
  }

  fragColor.rgb = ZERO_3;
  // fragColor.a = texel.a;
  fragColor.a = 1.0;
}
`;
      this.matShadow.uniforms.tSpriteAtlas.value = spriteAtlas.mapNormal;

      


      this.matBump = this.matShadow.clone();
      this.matBump.name = 'Shadow Mesh - Bump';
      this.matBump.vertexShader = /* glsl */`
precision mediump float;
#define TAU ${TAU}

${shaderSnippetSpriteAtlasFrames(spriteAtlas)}

uniform mat4 modelViewMatrix;
// uniform mat4 modelMatrix;
// uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;

uniform vec2 lightPos;

in int frameIndex;
in vec3 position;
in vec2 worldPos;
in vec2 pivot;
in vec2 posOffset;
in float angleInterp;
in vec2 scale;
in vec2 lightDir;

out vec3 vUv;

//
// matBump.vertexShader
//
void main() {
  if (frameIndex < 0) {
    // Degenerate the geometry into a single point
    gl_Position = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }
  Frame frame = frames[frameIndex];

  // vec2 lightDir = normalize(posOffset - lightPos);

  vec2 uv = position.xy;
  float rotCos = cos(TAU * angleInterp);
  float rotSin = sin(TAU * angleInterp);
  mat2 rot = mat2(
     rotCos, rotSin,
    -rotSin, rotCos
  );
  vec2 vert = (uv - pivot) * frame.size;
  vert = rot * vert;
  vert += posOffset;
  vert *= scale;
  vert += worldPos;

  vUv = vec3(frame.uvPos.xy + uv * frame.uvSize, frame.uvPos.z);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(vert, 0.0, 1.0);
}
`;
      this.matBump.fragmentShader = /* glsl */`
precision mediump float;
precision mediump sampler2DArray;

const vec3 ONE_3 = vec3(1.0);

uniform sampler2DArray tSpriteAtlas;

in vec3 vUv;

layout(location = 0) out vec4 fragColor;

//
// matBump.fragmentShader
//
void main() {
  vec4 texel = texture(tSpriteAtlas, vUv);
  if (texel.a < 0.001) {
    discard;
    return;
  }

  fragColor.rgb = ONE_3;
  // fragColor.a = texel.a;
  fragColor.a = 1.0;
}
`;
      this.matBump.needsUpdate = true;
    }
    load();
  }

  swapToBump() {
    this.material = this.matBump;
  }

  swapToShadow() {
    this.material = this.matShadow;
  }

  private updateAttibutesWithLight(lightBox: Box2, lightPos: Vec2, lightPosIsDir = false) {
    const {
      frameIndex,
      worldPos,
      pivot,
      posOffset,
      angleInterp,
      scale,
      lightDir,
    } = <{ [name: string]: BufferAttribute }>this.geometry.attributes;

    const frameIndexArray = <Int32Array>frameIndex.array;
    const worldPosArray = <Float32Array>worldPos.array;
    const pivotArray = <Float32Array>pivot.array;
    const posOffsetArray = <Float32Array>posOffset.array;
    const angleInterpArray = <Float32Array>angleInterp.array;
    const scaleArray = <Float32Array>scale.array;
    const lightDirArray = <Float32Array>lightDir.array;

    const shadowCasters = groupShadowCasters.cullByBox(lightBox);

    for (let indexSprite = 0; indexSprite < shadowCasters.length; ++indexSprite) {
      const object = shadowCasters[indexSprite];
      const sprite = <SpriteInstanceProps>object.behaviorProps.sprite;

      frameIndexArray[indexSprite * frameIndex.itemSize + 0] = sprite.frame.index;

      worldPosArray[indexSprite * worldPos.itemSize + 0] = object.worldPos.x;
      worldPosArray[indexSprite * worldPos.itemSize + 1] = object.worldPos.y;

      pivotArray[indexSprite * pivot.itemSize + 0] = sprite.pivot.x;
      pivotArray[indexSprite * pivot.itemSize + 1] = sprite.pivot.y;

      posOffsetArray[indexSprite * posOffset.itemSize + 0] = sprite.posOffset.x;
      posOffsetArray[indexSprite * posOffset.itemSize + 1] = sprite.posOffset.y;

      if (lightPosIsDir) {
        pos2.copy(lightPos);
      }
      else {
        pos2.sub(lightPos).normalize();
      }
      lightDirArray[indexSprite * lightDir.itemSize + 0] = pos2.x;
      lightDirArray[indexSprite * lightDir.itemSize + 1] = pos2.y;

      angleInterpArray[indexSprite * angleInterp.itemSize + 0] = object.angleInterp;

      pos2.set(
        object.scale.x,
        object.scale.y,
      );
      if (object.flipByDirX && object.dir.x < 0) {
        pos2.x *= -1;
      }
      scaleArray[indexSprite * scale.itemSize + 0] = pos2.x;
      scaleArray[indexSprite * scale.itemSize + 1] = pos2.y;
    }

    // Default the remaining values in the buffers
    if (shadowCasters.length < this.count) {
      frameIndexArray.fill( -1, shadowCasters.length * frameIndex.itemSize,  this.count * frameIndex.itemSize);
      worldPosArray.fill(    0, shadowCasters.length * worldPos.itemSize,    this.count * worldPos.itemSize);
      pivotArray.fill(     0.5, shadowCasters.length * pivot.itemSize,       this.count * pivot.itemSize);
      posOffsetArray.fill(   0, shadowCasters.length * posOffset.itemSize,   this.count * posOffset.itemSize);
      angleInterpArray.fill( 0, shadowCasters.length * angleInterp.itemSize, this.count * angleInterp.itemSize);
      scaleArray.fill(       1, shadowCasters.length * scale.itemSize,       this.count * scale.itemSize);
      lightDirArray.fill(    0, shadowCasters.length * lightDir.itemSize,    this.count * lightDir.itemSize);
    }
    this.count = Math.min(shadowCasters.length, this.maxCount);

    frameIndex.needsUpdate = true;
    worldPos.needsUpdate = true;
    pivot.needsUpdate = true;
    posOffset.needsUpdate = true;
    angleInterp.needsUpdate = true;
    scale.needsUpdate = true;
    lightDir.needsUpdate = true;
  }

  updateAttributesWithDirLight(lightObj: GameObject, camBox: Box2) {
    const lightDir = Vec2(
      Math.sin(TAU * lightObj.angleInterp),
      Math.cos(TAU * lightObj.angleInterp),
    );

    // Expand the camBox in the reverse lightDir 
    //   to allow shadow casting from offscreen
    pos2.copy(lightDir).multiplyScalar(-100);
    box2.copy(camBox);
    box2ExpandByScaleneVector(box2, pos2);

    this.updateAttibutesWithLight(box2, lightDir, true);
  }

  updateAttributesWithPointLight(lightObj: GameObject) {
    const light = <PointLightProps>lightObj.behaviorProps.pointLight;

    box2.min.copy(lightObj.worldPos);
    box2.min.x -= light.range;
    box2.min.y -= light.range;
    box2.max.copy(lightObj.worldPos);
    box2.max.x += light.range;
    box2.max.y += light.range;

    this.updateAttibutesWithLight(box2, lightObj.worldPos);
  }
}

export const shadowMesh = new ShadowMesh();