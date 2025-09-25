import { MAX_LIGHTS } from 'src/common/constants';
import { bloomMesh } from 'src/common/rendering/passes/light-pass/bloom-mesh';
import { dirLightFalloffMesh } from 'src/common/rendering/passes/light-pass/dir-light-falloff-mesh';
import { finalMesh } from 'src/common/rendering/passes/light-pass/final-mesh';
import { lightMesh } from 'src/common/rendering/passes/light-pass/light-mesh';
import { normalMesh } from 'src/common/rendering/passes/light-pass/normal-mesh';
import { pointLightFalloffMesh } from 'src/common/rendering/passes/light-pass/point-light-falloff-mesh';
import { shadowMesh } from 'src/common/rendering/passes/light-pass/shadow-mesh';
import { spriteMesh } from 'src/common/rendering/passes/light-pass/sprite-mesh';
import { ORIGIN_3 } from 'src/common/utils/three-utils';
import { groupDirLights, groupPointLights, groupSprites } from 'src/state/state-groups';
import {
  Box2,
  Camera,
  Color,
  OrthographicCamera,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget
} from 'three';
import { Pass } from 'three/examples/jsm/postprocessing/Pass';

const pos3 = new Vector3();
const camBox = new Box2();

const ambientColor = new Color(0.0, 0.0, 0.0);
const whiteColor = new Color(1.0, 1.0, 1.0);

export class CustomLightPass extends Pass {
  private shadowIndicesToClear: number[] = [];

  constructor(
    private camera: Camera
  ) {
    super();
  }

  setup(renderer: WebGLRenderer) {
    // Default all shadow atlas layers to white
    renderer.setClearColor(whiteColor, 1.0);
    for (let index = 0; index < MAX_LIGHTS; ++index) {
      renderer.setRenderTarget(lightMesh.rtShadowAtlas, index);
      renderer.clearColor();
    }
  }

  private renderShadowLayer(renderer: WebGLRenderer, indexAtlas: number) {
    // Flag the shadow atlas layers to be cleared after lights render
    this.shadowIndicesToClear.push(indexAtlas);
    renderer.setRenderTarget(lightMesh.rtShadowAtlas, indexAtlas);
    shadowMesh.swapToShadow();
    renderer.render(shadowMesh, this.camera);
    shadowMesh.swapToBump();
    renderer.render(shadowMesh, this.camera);
  }

  render(
    renderer: WebGLRenderer,
    writeBuffer: WebGLRenderTarget,
    readBuffer: WebGLRenderTarget,
    deltaTime: number,
    maskActive: boolean,
  ) {
    const camera = <OrthographicCamera>this.camera;
    pos3.copy(ORIGIN_3);
    camera.localToWorld(pos3);
    camBox.min.set(pos3.x + camera.left, pos3.y + camera.bottom);
    camBox.max.set(pos3.x + camera.right, pos3.y + camera.top);

    const spriteObjs = groupSprites.cullByBox(camBox);
    
    // Dir Light Falloff
    if (dirLightFalloffMesh.needsDraw) {
      renderer.setRenderTarget(lightMesh.rtDirWithFalloffAtlas, 0);
      renderer.setClearColor(0x000000, 1);
      renderer.clearColor();
      renderer.render(dirLightFalloffMesh, this.camera);

      dirLightFalloffMesh.needsDraw = false;
    }

    // Point Light Falloff
    if (pointLightFalloffMesh.needsDraw) {
      renderer.setRenderTarget(lightMesh.rtDirWithFalloffAtlas, 1);
      renderer.setClearColor(0x000000, 0);
      renderer.clearColor();
      renderer.render(pointLightFalloffMesh, this.camera);

      pointLightFalloffMesh.needsDraw = false;
    }

    // Normals
    {
      renderer.setRenderTarget(lightMesh.rtNormal, 0);
      renderer.setClearColor(0x000000, 0.0);
      renderer.clearColor();
      normalMesh.updateAttributes(spriteObjs);
      renderer.render(normalMesh, this.camera);
    }

    const visiblePointLights = groupPointLights.cullByBox(camBox);
    if (MAX_LIGHTS < visiblePointLights.length) {
      visiblePointLights.splice(MAX_LIGHTS, visiblePointLights.length - MAX_LIGHTS);
    }

    // Shaodws
    {
      renderer.autoClear = false;

      for (let index = 0; index < groupDirLights.list.length; ++index) {
        const lightObj = groupDirLights.list[index];
        shadowMesh.updateAttributesWithDirLight(lightObj, camBox);
        if (shadowMesh.count > 0) {
          this.renderShadowLayer(renderer, index);
        }
      }

      for (let index = 0; index < visiblePointLights.length; ++index) {
        const lightObj = visiblePointLights[index];
        shadowMesh.updateAttributesWithPointLight(lightObj);
        if (shadowMesh.count > 0) {
          const indexAtlas = groupDirLights.list.length + index;
          this.renderShadowLayer(renderer, indexAtlas);
        }
      }

      renderer.autoClear = true;
    }
    // Lights
    {
      renderer.setRenderTarget(spriteMesh.rtLight, 0);
      renderer.setClearColor(ambientColor, 1.0);
      renderer.clearColor();
      lightMesh.updateAttributesWithLights(camBox, visiblePointLights);
      renderer.render(lightMesh, this.camera);

      // Clear all the shadow atlas layers that we wrote to this frame
      renderer.setClearColor(whiteColor, 1.0);
      while (this.shadowIndicesToClear.length) {
        const index = this.shadowIndicesToClear.pop();
        
        renderer.setRenderTarget(lightMesh.rtShadowAtlas, index);
        renderer.clearColor();
      }
    }
    // Sprites
    {
      // renderer.setClearColor(ambientColor, 1.0);
      renderer.setClearColor(0x000000, 0.0);
      renderer.setRenderTarget(bloomMesh.rtEmmisveSplit, 0);
      spriteMesh.updateAttributes(spriteObjs);
      renderer.render(spriteMesh, this.camera);
    }
    // Bloom
    {
      bloomMesh.render(renderer, this.camera, finalMesh.rtFinal);
    }
    // Final
    {
      // Always render to screen
      renderer.setRenderTarget(null);
      renderer.render(finalMesh, this.camera);
    }
  }
}
