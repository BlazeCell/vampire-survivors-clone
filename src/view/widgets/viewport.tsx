import { debounce } from 'lodash-es';
import React, { Component } from 'react';
import { Subscription } from 'rxjs';
import { RENDER_HEIGHT, RENDER_WiDTH } from 'src/common/constants';
import { GameState } from 'src/common/game/game-state';
import { GameScene } from 'src/common/rendering/game-scene';
import { ServiceApp } from 'src/state/services/service-app';
import styled from 'styled-components/macro';
import { OrthographicCamera, PerspectiveCamera, WebGLRenderer } from 'three';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass';
import Container from 'typedi';

const Root = styled.div/*scss*/`
& {
  width: ${RENDER_WiDTH}px;
  height: ${RENDER_HEIGHT}px;
  margin-left: ${RENDER_WiDTH * 0.5}px;
  margin-top: ${RENDER_HEIGHT * 0.5}px;
  scale 2;
  background: blue;
}
`;

const _app = Container.get(ServiceApp);
export class Viewport extends Component<{
  scene: GameScene
}> {
  refElem = React.createRef<HTMLDivElement>();
  subs = new Subscription();
  renderer: WebGLRenderer = null;

  private _loadScene = async (scene: GameScene, state: GameState) => {
    await scene.load(this.renderer, state);

    await this.onResize();
  }

  private _unloadScene = async (scene: GameScene, state: GameState) => {
    await scene.unload(state);
  }

  componentDidMount = async () => {
    const {
      scene,
    } = this.props;

    this.renderer = new WebGLRenderer({ antialias: false });
    this.renderer.setClearColor(0x000000, 1);

    const domElem = this.renderer.domElement;
    domElem.style.imageRendering = 'pixelated';
    this.refElem.current.appendChild(domElem);

    const state = _app.getState();

    await this._loadScene(scene, state);

    window.addEventListener('resize', this.onResize);
    
    this.subs.add(_app.$.subscribe(this.renderScene));
  }

  renderScene = async (state: GameState) => {
    const {
      scene,
    } = this.props;

    {
      const perfStart = performance.now();
      await scene.render(state);
      const perfEnd = performance.now();
      state.perfAddRecord('scene render', perfEnd - perfStart);
    }
  }

  componentDidUpdate = async ({ scene: prevScene }) => {
    const {
      scene,
    } = this.props;

    if (prevScene !== scene) {
      const state = _app.getState();
      if (prevScene) {
        this._unloadScene(prevScene, state);
      }
      if (scene) {
        await this._loadScene(scene, state);
      }
    }
  }

  componentWillUnmount = async () => {
    window.removeEventListener('resize', this.onResize);
    this.subs.unsubscribe();
    
    const {
      scene,
    } = this.props;
    const state = _app.getState();
    await this._unloadScene(scene, state);
  }

  onResize = debounce(async () => {
    const {
      clientWidth: width,
      clientHeight: height,
    } = this.refElem.current;

    const {
      scene,
    } = this.props;
    const app = _app.getState();

    scene.composer.renderer.setSize(width, height);
    scene.composer.setSize(width, height);
    
    // PERFORMANCE: Most modern monitors have 2+ pixel ratio. 
    //   Allows for reduced artifacting, but at the cost of performance
    scene.composer.renderer.setPixelRatio(Math.round(window.devicePixelRatio));
    const pixelRatio = scene.composer.renderer.getPixelRatio();
    const passes = scene.composer.passes as (ShaderPass & RenderPass)[];
    passes.forEach(pass => {
      const resolution = pass.material?.uniforms['resolution']?.value;
      if (resolution) {
        resolution.x = 1 / ( width * pixelRatio );
        resolution.y = 1 / ( height * pixelRatio );
      }

      const aspect = width / height;
      const camera = pass.camera as OrthographicCamera & PerspectiveCamera;
      if (camera) {
        if (camera.isOrthographicCamera) {
          const resWidth = Math.round(540 * aspect);
          const resHeight = 540;

          camera.left   = resWidth / -2;
          camera.right  = resWidth /  2;
          camera.top    = resHeight /  2;
          camera.bottom = resHeight / -2;
          camera.near   = -10000.0;
          camera.far    = 10000;
        }
        camera.updateProjectionMatrix();
      }
      app.viewport.width = width;
      app.viewport.height = height;
      app.viewport.aspect = aspect;
    });
  }, 10, { leading: true });

  render = () => {
    return (
      <Root
        ref={this.refElem}
      />
    )
  }
}