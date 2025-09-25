import { processCollisions } from 'src/common/game/collision';
import { recyclerGameIntervals } from 'src/common/game/game-interval';
import { GameObject, recyclerGameObjects } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { GameScene } from 'src/common/rendering/game-scene';
import { CustomLightPass } from 'src/common/rendering/passes/light-pass/light-pass';
import { Vec2, Vec3, Vec4 } from 'src/common/utils/three-utils';
import { deepMerge } from 'src/common/utils/utils';
import { enemyCharacterData, EnemyCharacterName } from 'src/data/game-data/character-data/enemy-data';
import { playerRecylcers } from 'src/data/game-data/character-data/player-data';
import { spriteAtlas } from 'src/data/generated/sprite-atlas';
import { stageTestMap } from 'src/data/generated/stages/stageTestMap';
import { prefabProp_CrystalRock_1, prefabProp_CrystalRock_2, prefabProp_CrystalRock_3, prefabProp_CrystalRock_4, prefabProp_CrystalRock_5, prefabProp_CrystalRock_6, prefabProp_CrystalRock_7, prefabProp_CrystalRock_8, prefabProp_CrystalRock_animated } from 'src/data/prefabs/prefab-prop-crystal-rock';
import { prefabProp_Staff } from 'src/data/prefabs/prefab-prop-staff';
import { BehaviorCustomUpdate } from 'src/state/behaviors/behavior-custom-update';
import { BehaviorDirLight } from 'src/state/behaviors/behavior-dir-light';
import { BehaviorPointLight } from 'src/state/behaviors/behavior-point-light';
import { BehaviorSpriteInstance, RenderLayer } from 'src/state/behaviors/behavior-sprite-instance';
import { ServiceDev } from 'src/state/services/service-dev';
import {
  BoxGeometry,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  Vector2,
  WebGLRenderer
} from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';
import Container from 'typedi';

const _dev = Container.get(ServiceDev);

export class SceneTest implements GameScene {
  camera = new OrthographicCamera();
  composer: EffectComposer = null;
  stages: GameObject[] = [];
  spriteA: GameObject = null;
  spriteB: GameObject = null;

  private async _load(state: GameState) {
    {
      const devState = _dev.getState();

      // this.stage = stageTestMap.compose(null, state);
      // this.stage = stageDebugMap.compose(null, state);

      for (let y = 0; y < 8; ++y) {
        for (let x = 0; x < 8; ++x) {
          const stage = stageTestMap.compose(null, state);
          stage.rawPos.x = x * 30 * 32;
          stage.rawPos.y = y * 20 * 32;
          stage.updateMatrixWorld(true);
          this.stages.push(stage);
        }
      }

      
      recyclerGameObjects.compose(
        null,
        state,
        {
          name: 'Flat Sprite',
          pos: Vec2(2000, 1500),
          scale: Vec2(10.0, 10.0),
          behaviors: [
            new BehaviorSpriteInstance({
              frame: spriteAtlas.frames.general_debugSquare_100,
              color: Vec4(0.0, 0.0, 0.6, 1.0),
            }),
          ],
        },
      );

      // Lights
      {
        // Dir
        {
          recyclerGameObjects.compose(
            null,
            state,
            {
              name: 'Dir Light 1',
              angleInterp: 0.125,
              behaviors: [
                new BehaviorDirLight({
                  color: Vec3(1, 1, 1),
                  intensity: 0.5,
                }),
                new BehaviorCustomUpdate({
                  update: (object: GameObject, state: GameState) => {
                    object.angleInterp = (object.angleInterp + (state.deltaTime * 0.001)) % 1;
                  },
                }),
              ],
            },
          );
        }


        // Fixed
        {
          // recyclerGameObjects.compose(
          //   null,
          //   state,
          //   {
          //     name: 'Fixed Point Light 1',
          //     pos: Vec2(200, 0),
          //     behaviors: [
          //       new BehaviorPointLight({
          //         range: 500,
          //         color: Vec3(1, 1, 1),
          //         intensity: 0.5,
          //       }),
          //     ],
          //   }
          // );
          recyclerGameObjects.compose(
            null,
            state,
            {
              name: 'Fixed Point Light 2',
              pos: Vec2(700, 1000),
              behaviors: [
                new BehaviorPointLight({
                  range: 50,
                  color: Vec3(1, 1, 1),
                  intensity: 0.5,
                }),
                new BehaviorCustomUpdate({
                  compose: (object, state) => {
                    object.behaviorProps.custom = { time: 0 };
                  },
                  update: (object, state) => {
                    object.behaviorProps.custom.time = (object.behaviorProps.custom.time + state.deltaTime) % 1;
                    const interp = object.behaviorProps.custom.time / 1;

                    if (interp < 0.5) {
                      object.behaviorProps.pointLight.range = 98 + 4 * interp * 2;
                    }
                    else {
                      object.behaviorProps.pointLight.range = 102 - 4 * (interp - 0.5) * 2;
                    }
                    object.updateMatrixWorld(true);

                  },
                  reclaim: (object, state) => {
                    delete object.behaviorProps.custom;
                  },
                }),
              ],
            }
          );
        }

        recyclerGameObjects.compose(
          null,
          state,
          {
            name: 'Fixed Point Light 1',
            pos: Vec2(200, 0),
            behaviors: [
              new BehaviorPointLight({
                range: 200,
                color: Vec3(1, 1, 1),
                intensity: 0.5,
              }),
              new BehaviorCustomUpdate({
                compose: (object, state) => {
                  object.behaviorProps.custom = { time: 0 };
                },
                update: (object, state) => {
                  object.behaviorProps.custom.time = (object.behaviorProps.custom.time + state.deltaTime) % 8;
                  const interp = object.behaviorProps.custom.time / 8;

                  if (interp < 0.5) {
                    object.rawPos.x = 0 + 400 * interp * 2;
                  }
                  else {
                    object.rawPos.x = 400 - 400 * (interp - 0.5) * 2;
                  }
                  object.updateMatrixWorld(true);

                },
                reclaim: (object, state) => {
                  delete object.behaviorProps.custom;
                },
              }),
            ],
          }
        );
        recyclerGameObjects.compose(
          null,
          state,
          {
            name: 'Fixed Point Light 1',
            pos: Vec2(200, -200),
            behaviors: [
              new BehaviorPointLight({
                range: 200,
                color: Vec3(1, 1, 1),
                intensity: 0.5,
              }),
              new BehaviorCustomUpdate({
                compose: (object, state) => {
                  object.behaviorProps.custom = { time: 0 };
                },
                update: (object, state) => {
                  object.behaviorProps.custom.time = (object.behaviorProps.custom.time + state.deltaTime) % 4;
                  const interp = object.behaviorProps.custom.time / 4;

                  if (interp < 0.5) {
                    object.rawPos.x = 0 + 400 * interp * 2;
                  }
                  else {
                    object.rawPos.x = 400 - 400 * (interp - 0.5) * 2;
                  }
                  object.updateMatrixWorld(true);

                },
                reclaim: (object, state) => {
                  delete object.behaviorProps.custom;
                },
              }),
            ],
          }
        );

        recyclerGameObjects.compose(
          null,
          state,
          deepMerge(
            prefabProp_CrystalRock_animated,
            {
              pos: Vec2(0, 200),
            }
          ),
        );
        recyclerGameObjects.compose(
          null,
          state,
          deepMerge(
            prefabProp_Staff,
            {
              pos: Vec2(200, 200),
            }
          ),
        );

        
        recyclerGameObjects.compose(
          null,
          state,
          deepMerge(
            prefabProp_CrystalRock_1,
            {
              pos: Vec2(0, 400),
            }
          ),
        );
        recyclerGameObjects.compose(
          null,
          state,
          deepMerge(
            prefabProp_CrystalRock_2,
            {
              pos: Vec2(100, 400),
            }
          ),
        );
        recyclerGameObjects.compose(
          null,
          state,
          deepMerge(
            prefabProp_CrystalRock_3,
            {
              pos: Vec2(200, 400),
            }
          ),
        );
        recyclerGameObjects.compose(
          null,
          state,
          deepMerge(
            prefabProp_CrystalRock_4,
            {
              pos: Vec2(300, 400),
            }
          ),
        );
        recyclerGameObjects.compose(
          null,
          state,
          deepMerge(
            prefabProp_CrystalRock_5,
            {
              pos: Vec2(400, 400),
            }
          ),
        );
        recyclerGameObjects.compose(
          null,
          state,
          deepMerge(
            prefabProp_CrystalRock_6,
            {
              pos: Vec2(500, 400),
            }
          ),
        );
        recyclerGameObjects.compose(
          null,
          state,
          deepMerge(
            prefabProp_CrystalRock_7,
            {
              pos: Vec2(600, 400),
            }
          ),
        );
        recyclerGameObjects.compose(
          null,
          state,
          deepMerge(
            prefabProp_CrystalRock_8,
            {
              pos: Vec2(700, 400),
            }
          ),
        );

        
        // // Random
        // for (let index = 0; index < 1000; ++index) {
        //   recyclerGameObjects.compose(
        //     `Random Point Light ${index}`,
        //     null,
        //     state,
        //     [
        //       new BehaviorPointLight({
        //         pos: new Vector2().random().subScalar(0.5).multiplyScalar(2 * 100).add(new Vector2(600, 100)),
        //         range: 50 + (Math.random() * 50),
        //         color: new Vector3().random(),
        //         intensity: 0.5 + (Math.random() * 0.5),
        //       })
        //     ],
        //   );
        // }
      }

      {
          const obj = recyclerGameObjects.compose(
            null,
            state,
            {
              name: 'Normal Test',
              behaviors:[
                new BehaviorSpriteInstance({
                  frame: spriteAtlas.frames.general_wallStone_27,
                  layer: RenderLayer.Environment,
                  layerOffset: 500,
                }),
              ],
            },
          );
          obj.rawPos.set(200, 0);
          obj.updateMatrixWorld(true);
      }

      const geometry = new BoxGeometry( 10, 10, 10 );
      const material = new MeshBasicMaterial( { color: 0x00ff00 } );
      const cube = new Mesh( geometry, material );
      state.debugScene.add(cube);

      const player = playerRecylcers[state.playerData.name].compose(null, state);
      player.rawPos.set(0, 0);
      if (devState.recordedStagePosition) {
        player.rawPos.copy(devState.recordedStagePosition);
      }
      state.player = player;

      player.add(this.camera);

      let posEnemy = new Vector2();
      // {
      //   const count = 10;
      //   for (let index = 0; index < count; ++index) {
      //     const enemy = enemyCharacterData[EnemyCharacterName.Dummy].compose(null, state);
  
      //     const angle = TAU / count * index;
      //     enemy.rawPos.set(
      //       600 + Math.cos(angle) * 400,
      //       200 + Math.sin(angle) * 400
      //     );
      //     enemy.updateMatrixWorld(true);
      //   }
      // }
      for (let index = 0; index < (devState.overrideSpawnCount ?? 0); ++index) {
        const enemy = enemyCharacterData[EnemyCharacterName.NegaGuy].compose(null, state);

        posEnemy.random()
          .subScalar(0.5)
          .normalize()
          .multiplyScalar(250 + Math.random() * 100);
        enemy.rawPos.copy(posEnemy);
        enemy.updateMatrixWorld(true);
      }
    }
  }
  public async load(renderer: WebGLRenderer, state: GameState) {
    await spriteAtlas.untilLoaded;

    await this._load(state);

    this.composer = new EffectComposer(renderer);
    const passLights = new CustomLightPass(this.camera);
    passLights.setup(renderer);
    this.composer.addPass(passLights);
    // const passTest = new CustomTestPass(this.camera);
    // this.composer.addPass(passTest);
    const passScene = new RenderPass(state.debugScene, this.camera);
    passScene.clear = false;
    this.composer.addPass(passScene);

    state.activeScene = this;
  }

  
  private async _unload(state: GameState) {
    recyclerGameObjects.reclaimAll(state);
    this.stages.splice(0, this.stages.length);

    state.debugScene.clear();
  }

  public async unload(state: GameState) {
    await this._unload(state);

    if (state.activeScene === this) {
      state.activeScene = null;
    }

    this.composer.passes.forEach(pass => pass.dispose());
    this.composer.renderer.dispose();
    this.composer.dispose();
    this.composer = null;
  }

  public async reload(state: GameState) {
    await this._unload(state);
    await this._load(state);
  }

  public async render(state: GameState) {
    {
      const perfStart = performance.now();
      recyclerGameObjects.update(state);
      const perfEnd = performance.now();
      state.perfAddRecord('update objs', perfEnd - perfStart);
    }
    {
      const perfStart = performance.now();
      recyclerGameIntervals.update(state);
      const perfEnd = performance.now();
      state.perfAddRecord('update intervals', perfEnd - perfStart);
    }

    if (state.deltaTime) {
      processCollisions(state);
    }

    {
      const perfStart = performance.now();
      recyclerGameObjects.reclaimAllPending(state);
      const perfEnd = performance.now();
      state.perfAddRecord('reclaim pending', perfEnd - perfStart);
    }
    
    {
      const perfStart = performance.now();
      this.composer.render(state.deltaTime);
      const perfEnd = performance.now();
      state.perfAddRecord('gpu render', perfEnd - perfStart);
    }

    _dev.recordState();
  }
}
