import { InputAction, InputContext, InputSource } from 'src/common/input';
import { delayFor } from 'src/common/utils/utils';
import { MenuType } from 'src/data/game-data/menu-data';
import { ServiceApp } from 'src/state/services/service-app';
import { ServiceMenu } from 'src/state/services/service-menu';
import { ServiceScene } from 'src/state/services/service-scene';
import { ServiceSettings } from 'src/state/services/service-settings';
import { SceneBlank } from 'src/view/scenes/scene-blank';
import { Vector2 } from 'three';
import Container, { Service } from 'typedi';

const moveTo = new Vector2();

const _app = Container.get(ServiceApp);
const _menu = Container.get(ServiceMenu);
const _settings = Container.get(ServiceSettings);
const _scene = Container.get(ServiceScene);

@Service()
export class ServiceStage {
  
  public moveOriginOffset = new Vector2();
  public moveDir = new Vector2();
  public aimDir = new Vector2(1, 0);
  public isStrafing = false;
  public isMovingTo = false;

  constructor() {
    window.requestAnimationFrame(() => {
      _app.contexts$[InputContext.Stage].subscribe(({ state, input }) => {
        if (state.debugMode) {
          if (input.isActiveStart(InputAction.DebugPause)) {
            _app.set({
              isPaused: !state.isPaused,
            });
            return;
          }
          if (input.isActiveStart(InputAction.DebugLevelUp)) {
            _menu.openMenuSet(MenuType.StageLevelUp);
            return;
          }
        }

        if (input.isActiveStart(InputAction.ToggleMenu)) {
          _menu.openMenuSet(MenuType.StageRoot);
          return;
        }
  
        const {
          moveFromPlayer,
          virtualThumbstickSize,
        } = _settings;
      
        let isStrafing = false;
        let isMovingTo = false;
        moveTo.set(0, 0);
        if (input.isActive(InputAction.StrafeTo)) {
          isStrafing = true;
          isMovingTo = true;
        }
        if (
          isMovingTo ||
          input.isActive(InputAction.MoveTo)
        ) {
          isMovingTo = true;
          if (input.state.lastSource === InputSource.Mouse) {
            moveTo.copy(input.state.mouse.position);
          }
          else
          if (input.state.lastSource === InputSource.Touch) {
            let neededTouchCount = <number>input.actionMappings.touch.moveTo[0];
            for (let index = 0; index < neededTouchCount; ++index) {
              let pos = input.state.touch.positions[index];
              moveTo.add(pos);
            }
            moveTo.divideScalar(neededTouchCount);
          }
          // Convert from screen space to world space
          moveTo.set(
            moveTo.x - (state.viewport.width * 0.5),
            -moveTo.y + (state.viewport.height * 0.5),
          );
        }
        else {
          let value: number;
          if (value = input.isActive(InputAction.Vertical)) {
            moveTo.y += -value * virtualThumbstickSize;
          }
          if (value = input.isActive(InputAction.Horizontal)) {
            moveTo.x += value * virtualThumbstickSize;
          }
          if (!moveTo.x && !moveTo.y) {
            if (value = input.isActive(InputAction.Up)) {
              moveTo.y += value * virtualThumbstickSize;
            }
            if (value = input.isActive(InputAction.Down)) {
              moveTo.y -= value * virtualThumbstickSize;
            }
            if (value = input.isActive(InputAction.Left)) {
              moveTo.x -= value * virtualThumbstickSize;
            }
            if (value = input.isActive(InputAction.Right)) {
              moveTo.x += value * virtualThumbstickSize;
            }
          }
        }
      
        if (isMovingTo) {
          // If we weren't moving to on the previous
          //   frame, set the move origin
          if (!this.isMovingTo) {
            if (moveFromPlayer) {
              this.moveOriginOffset.set(0, 0);
            }
            else {
              this.moveOriginOffset.copy(moveTo);
            }
          }
        }
        else {
          this.moveOriginOffset.set(0, 0);
        }
        this.moveDir
          .subVectors(moveTo, this.moveOriginOffset)
          .divideScalar(virtualThumbstickSize)
        ;
        let moveLengthSq = this.moveDir.lengthSq();
        if (moveLengthSq > 1) {
          this.moveDir.normalize();
        }
        this.isMovingTo = isMovingTo;
      
        if (
          !isStrafing &&
          input.isActive(InputAction.Strafe)
        ) {
          isStrafing = true;
        }
        if (
          !isStrafing &&
          moveLengthSq > 0
        ) {
          this.aimDir.copy(this.moveDir);
          if (moveLengthSq !== 1) {
            this.aimDir.normalize();
          }
        }
        this.isStrafing = isStrafing;
      });
    });
  }

  abandon = async () => {
    _menu.closeMenus(InputContext.PreGame);
    await delayFor(500);
    const scene = new SceneBlank();
    _scene.load(scene);
  }
}