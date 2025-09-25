import { RENDER_HEIGHT, RENDER_WiDTH } from 'src/common/constants';
import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { shaderSnippetSpriteAtlasFrames } from 'src/common/rendering/passes/light-pass/shader-snippet-sprite-atlas-frames';
import { swapRemoveAtAndGetNew } from 'src/common/utils/array-utils';
import { TAU } from 'src/common/utils/three-utils';
import { spriteAtlas } from 'src/data/generated/sprite-atlas';
import { SpriteInstanceProps } from 'src/state/behaviors/behavior-sprite-instance';
import { groupShadowCasters, groupSprites } from 'src/state/state-groups';
import {
  BufferAttribute,
  DoubleSide,
  FloatType,
  GLSL3,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  LessDepth,
  NearestFilter,
  RawShaderMaterial,
  RGBAFormat,
  Vector2,
  WebGLRenderTarget
} from 'three';

const pos2 = new Vector2();

export class SpriteMesh extends InstancedMesh {
  maxCount = 0;

  rtLight: WebGLRenderTarget;

  constructor(maxCount = 10000) {
    const geometry = new InstancedBufferGeometry();
    const positions = new Float32Array([
      0.0, 0.0, 0.0,
      1.0, 0.0, 0.0,
      0.0, 1.0, 0.0,

      0.0, 1.0, 0.0,
      1.0, 0.0, 0.0,
      1.0, 1.0, 0.0,
    ]);
    geometry.setAttribute('position', new BufferAttribute( positions, 3 ));
    geometry.instanceCount = maxCount;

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

    const layerOffsetArray = new Float32Array(
      new Array(maxCount).fill(0).flatMap(() => ([0.0]))
    );
    geometry.setAttribute('layerOffset', new InstancedBufferAttribute( layerOffsetArray, 1 ));

    const angleInterpArray = new Float32Array(
      new Array(maxCount).fill(0).flatMap(() => ([0.0]))
    );
    geometry.setAttribute('angleInterp', new InstancedBufferAttribute( angleInterpArray, 1 ));

    const scaleArray = new Float32Array(
      new Array(maxCount).fill(0).flatMap(() => ([1.0, 1.0]))
    );
    geometry.setAttribute('scale', new InstancedBufferAttribute( scaleArray, 2 ));

    const colorArray = new Float32Array(
      new Array(maxCount).fill(0).flatMap(() => ([1.0, 1.0, 1.0, 1.0]))
    );
    geometry.setAttribute('color', new InstancedBufferAttribute( colorArray, 4 ));

    const material = new RawShaderMaterial({
      name: 'Sprite Mesh',
      glslVersion: GLSL3,
      side: DoubleSide,
      transparent: true,
      depthFunc: LessDepth,
      uniforms: {
        tSpriteAtlas: { value: null },
        tEmissiveAtlas: { value: null },
        tLight: { value: null },
      },
    });

    super(
      geometry,
      material,
      maxCount
    );

    this.frustumCulled = false;
    this.maxCount = maxCount;

    const load = async () => {
      await spriteAtlas.untilLoaded;
      
      material.vertexShader = /* glsl */`
precision mediump float;
#define TAU ${TAU}

${shaderSnippetSpriteAtlasFrames(spriteAtlas)}

uniform mat4 modelViewMatrix;
// uniform mat4 modelMatrix;
// uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;

in int frameIndex;
in vec3 position;
in vec2 worldPos;
in vec2 pivot;
in vec2 posOffset;
in float layerOffset;
in float angleInterp;
in vec2 scale;
in vec4 color;

out vec3 vUv;
out vec2 vScreenUv;
out vec4 vColor;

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
  vColor = color;
  vec4 screenPos = projectionMatrix * modelViewMatrix * vec4( vert, -posOffset.y + layerOffset, 1.0 );
  vScreenUv = (screenPos.xy * 0.5) + 0.5;
  gl_Position = screenPos;
}
`;
      material.fragmentShader = /* glsl */`
precision mediump float;
precision mediump sampler2D;
precision mediump sampler2DArray;

uniform sampler2DArray tSpriteAtlas;
uniform sampler2DArray tEmissiveAtlas;
uniform sampler2D tLight;

in vec3 vUv;
in vec2 vScreenUv;
in vec4 vColor;

layout(location = 0) out vec4 outBase;
layout(location = 1) out vec4 outEmissive;

void main() {
  vec4 sprite = texture(tSpriteAtlas, vUv) * vColor;
  vec4 emission = texture(tEmissiveAtlas, vUv);
  if (sprite.a < 0.001 && emission.a < 0.001) {
    discard;
    return;
  }

  sprite.rgb *= 1.0 - emission.a;

  vec4 luxel = texture(tLight, vScreenUv);
  outBase.rgb = sprite.rgb * luxel.rgb;
  outBase.a = sprite.a;

  outEmissive = emission;
}
`;
      material.uniforms.tSpriteAtlas.value = spriteAtlas.mapBase;
      material.uniforms.tEmissiveAtlas.value = spriteAtlas.mapEmissive;

      this.rtLight = new WebGLRenderTarget(
        RENDER_WiDTH,
        RENDER_HEIGHT,
        {
          format: RGBAFormat,
          type: FloatType,
          minFilter: NearestFilter,
          magFilter: NearestFilter,
        },
      );
      material.uniforms.tLight.value = this.rtLight.texture;

      material.needsUpdate = true;
    }
    load();
  }

  registerInstance(object: GameObject, state: GameState) {
    const sprite = <SpriteInstanceProps>object.behaviorProps.sprite;
    if (sprite.isStatic) {
      sprite.indexSprite = groupSprites.static.length;
      groupSprites.static.push(object);
      if (sprite.castsShadow) {
        sprite.indexShadow = groupShadowCasters.static.length;
        groupShadowCasters.static.push(object);
      }
    }
    else {
      sprite.indexSprite = groupSprites.active.length;
      groupSprites.active.push(object);
      if (sprite.castsShadow) {
        sprite.indexShadow = groupShadowCasters.active.length;
        groupShadowCasters.active.push(object);
      }
    }
  }
  unregisterInstance(object: GameObject, state: GameState) {
    const sprite = <SpriteInstanceProps>object.behaviorProps.sprite;
    let swapObjSprite: GameObject;
    let swapObjShadow: GameObject;
    if (sprite.isStatic) {
      swapObjSprite = swapRemoveAtAndGetNew(groupSprites.static, sprite.indexSprite);
      if (sprite.castsShadow) {
        swapObjShadow = swapRemoveAtAndGetNew(groupShadowCasters.static, sprite.indexShadow);
      }
    }
    else {
      swapObjSprite = swapRemoveAtAndGetNew(groupSprites.active, sprite.indexSprite);
      if (sprite.castsShadow) {
        swapObjShadow = swapRemoveAtAndGetNew(groupShadowCasters.active, sprite.indexShadow);
      }
    }

    (<SpriteInstanceProps>swapObjSprite.behaviorProps.sprite).indexSprite = sprite.indexSprite;
    if (swapObjShadow) {
      (<SpriteInstanceProps>swapObjShadow.behaviorProps.sprite).indexShadow = sprite.indexShadow;
    }
  }

  updateAttributes(spriteObjs: GameObject[]) {
    const {
      frameIndex,
      worldPos,
      pivot,
      posOffset,
      layerOffset,
      angleInterp,
      scale,
      color,
    } = <{ [name: string]: BufferAttribute }>this.geometry.attributes;

    const frameIndexArray = <Int32Array>frameIndex.array;
    const worldPosArray = <Float32Array>worldPos.array;
    const pivotArray = <Float32Array>pivot.array;
    const posOffsetArray = <Float32Array>posOffset.array;
    const layerOffsetArray = <Float32Array>layerOffset.array;
    const angleInterpArray = <Float32Array>angleInterp.array;
    const scaleArray = <Float32Array>scale.array;
    const colorArray = <Float32Array>color.array;

    for (let indexSprite = 0; indexSprite < spriteObjs.length; ++indexSprite) {
      const object = spriteObjs[indexSprite];
      const sprite = <SpriteInstanceProps>object.behaviorProps.sprite;

      frameIndexArray[indexSprite * frameIndex.itemSize + 0] = sprite.frame.index;
      
      worldPosArray[indexSprite * worldPos.itemSize + 0] = object.worldPos.x;
      worldPosArray[indexSprite * worldPos.itemSize + 1] = object.worldPos.y;

      pivotArray[indexSprite * pivot.itemSize + 0] = sprite.pivot.x;
      pivotArray[indexSprite * pivot.itemSize + 1] = sprite.pivot.y;

      posOffsetArray[indexSprite * posOffset.itemSize + 0] = sprite.posOffset.x;
      posOffsetArray[indexSprite * posOffset.itemSize + 1] = sprite.posOffset.y;

      layerOffsetArray[indexSprite * layerOffset.itemSize + 0] = sprite.layer + sprite.layerOffset + (sprite.isTransparent ? 100 : 0);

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

      colorArray[indexSprite * color.itemSize + 0] = sprite.color.x;
      colorArray[indexSprite * color.itemSize + 1] = sprite.color.y;
      colorArray[indexSprite * color.itemSize + 2] = sprite.color.z;
      colorArray[indexSprite * color.itemSize + 3] = sprite.color.w;
    }

    // Default the remaining values in the buffers
    if (spriteObjs.length < this.count) {
      frameIndexArray.fill(    -1,   spriteObjs.length * frameIndex.itemSize,     this.count * frameIndex.itemSize);
      worldPosArray.fill(       0,   spriteObjs.length * worldPos.itemSize,       this.count * worldPos.itemSize);
      pivotArray.fill(          0.5, spriteObjs.length * pivot.itemSize,          this.count * pivot.itemSize);
      posOffsetArray.fill(      0,   spriteObjs.length * posOffset.itemSize,      this.count * posOffset.itemSize);
      layerOffsetArray.fill(    0,   spriteObjs.length * layerOffset.itemSize,    this.count * layerOffset.itemSize);
      angleInterpArray.fill(    0,   spriteObjs.length * angleInterp.itemSize,    this.count * angleInterp.itemSize);
      scaleArray.fill(          1,   spriteObjs.length * scale.itemSize,          this.count * scale.itemSize);
      colorArray.fill(          1,   spriteObjs.length * color.itemSize,          this.count * color.itemSize);
    }
    this.count = Math.min(spriteObjs.length, this.maxCount);

    frameIndex.needsUpdate = true;
    worldPos.needsUpdate = true;
    pivot.needsUpdate = true;
    posOffset.needsUpdate = true;
    layerOffset.needsUpdate = true;
    angleInterp.needsUpdate = true;
    scale.needsUpdate = true;
    color.needsUpdate = true;
  }

  dispose(): this {
    this.rtLight.dispose();

    return this;
  }
}

export const spriteMesh = new SpriteMesh();