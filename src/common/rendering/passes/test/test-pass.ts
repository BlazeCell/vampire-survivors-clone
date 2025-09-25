import { testMeshA } from 'src/common/rendering/passes/test/test-mesh-a';
import { testMeshB } from 'src/common/rendering/passes/test/test-mesh-b';
import {
  Box2,
  Camera,
  Color,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget
} from 'three';
import { Pass } from 'three/examples/jsm/postprocessing/Pass';

const pos3 = new Vector3();
const camBox = new Box2();

const ambientColor = new Color(0.3, 0.3, 0.3);
const whiteColor = new Color(1.0, 1.0, 1.0);

export class CustomTestPass extends Pass {
  constructor(
    private camera: Camera
  ) {
    super();
  }

  render(
    renderer: WebGLRenderer,
    writeBuffer: WebGLRenderTarget,
    readBuffer: WebGLRenderTarget,
    deltaTime: number,
    maskActive: boolean,
  ) {
    // Color
    {
      renderer.autoClear = false;

      renderer.setRenderTarget(testMeshA.rtColorAtlas);
      // renderer.setRenderTarget(null);
      testMeshB.updateAttributes();
      renderer.render(testMeshB, this.camera);

      renderer.autoClear = true;
    }
    // Quads
    {
      if (this.renderToScreen) {
        renderer.setRenderTarget(null);
      } else {
        renderer.setRenderTarget(writeBuffer, 0);
      }
      testMeshA.updateAttributes();
      renderer.render(testMeshA, this.camera);
    }
  }
}
