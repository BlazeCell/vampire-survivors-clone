import { flatten, uniq } from 'lodash-es';
import { ActionMapping, InputAction, InputSource } from 'src/common/input';
import { Dict, Expand, NDict } from 'src/common/utils/ts-utils';
import { ServiceSettings } from 'src/state/services/service-settings';
import { Vector2 } from 'three';
import Container, { Service } from 'typedi';

type DiscreteInputState<T> = Expand<{
  toggled: boolean,
  value: T,
}>;

type DeltaInput = {
  source: InputSource,
  button: string | number,
  value?: number,
};

const _settings = Container.get(ServiceSettings);

@Service()
export class ServiceInput {
  public readonly actionMappings = <{[key in InputSource]: ActionMapping}>{
    [InputSource.Mouse]: <ActionMapping>{
      [InputAction.Confirm]: [],
      [InputAction.Cancel]: [
        '2',
      ],
      [InputAction.ToggleMenu]: [],
      [InputAction.Up]: [],
      [InputAction.Down]: [],
      [InputAction.Left]: [],
      [InputAction.Right]: [],
      [InputAction.Horizontal]: [],
      [InputAction.Vertical]: [],
      [InputAction.Strafe]: [],
      [InputAction.MoveTo]: [
        '0',
      ],
      [InputAction.StrafeTo]: [
        '2',
      ],
    },
    [InputSource.Touch]: <ActionMapping>{
      [InputAction.Confirm]: [],
      [InputAction.Cancel]: [],
      [InputAction.ToggleMenu]: [],
      [InputAction.Up]: [],
      [InputAction.Down]: [],
      [InputAction.Left]: [],
      [InputAction.Right]: [],
      [InputAction.Horizontal]: [],
      [InputAction.Vertical]: [],
      [InputAction.Strafe]: [],
      [InputAction.MoveTo]: [
        1,
      ],
      [InputAction.StrafeTo]: [
        2,
      ],
    },
    [InputSource.Gamepad]: <ActionMapping>{
      [InputAction.Confirm]: [
        '0'
      ],
      [InputAction.Cancel]: [
        '1'
      ],
      [InputAction.ToggleMenu]: [
        '9'
      ],
      [InputAction.Up]: [
        '12',
        'axis1neg',
        'axis3neg',
      ],
      [InputAction.Down]: [
        '13',
        'axis1pos',
        'axis3pos',
      ],
      [InputAction.Left]: [
        '14',
        'axis0neg',
        'axis2neg',
      ],
      [InputAction.Right]: [
        '15',
        'axis0pos',
        'axis2pos',
      ],
      [InputAction.Horizontal]: [
        'axis0',
        'axis2',
      ],
      [InputAction.Vertical]: [
        'axis1',
        'axis3',
      ],
      [InputAction.Strafe]: [
        '0',
        '4',
        '5',
        '6',
        '7',
      ],
      [InputAction.MoveTo]: [],
      [InputAction.StrafeTo]: [],
    },
    [InputSource.Keyboard]: <ActionMapping>{
      [InputAction.Confirm]: [
        'Space',
        'Enter',
        'KeyE',
      ],
      [InputAction.Cancel]: [
        'Escape',
        'Backspace',
        'KeyQ',
      ],
      [InputAction.ToggleMenu]: [
        'Escape',
        'Backspace',
        'KeyQ',
      ],
      [InputAction.Up]: [
        'KeyW',
        'ArrowUp',
      ],
      [InputAction.Down]: [
        'KeyS',
        'ArrowDown',
      ],
      [InputAction.Left]: [
        'KeyA',
        'ArrowLeft',
      ],
      [InputAction.Right]: [
        'KeyD',
        'ArrowRight',
      ],
      [InputAction.Horizontal]: [],
      [InputAction.Vertical]: [],
      [InputAction.Strafe]: [
        'Space',
        'LeftShift',
      ],
      [InputAction.MoveTo]: [],
      [InputAction.StrafeTo]: [],
      [InputAction.DebugLevelUp]: [
        'KeyL',
      ],
      [InputAction.DebugPause]: [
        'KeyP',
      ],
    },
  }
  
  private _uniqMappedKeys = uniq(flatten(Object.values(this.actionMappings.keyboard)));

  public readonly state = {
    lastSource: <InputSource>InputSource.None,
    [InputSource.Mouse]: {
      position: new Vector2(),
      buttons: <NDict<DiscreteInputState<number>>>{},
    },
    [InputSource.Touch]: {
      positions: <Vector2[]>[],
      prevPositions: <Vector2[]>[],
    },
    [InputSource.Gamepad]: {
      buttons: <Dict<DiscreteInputState<number>>>{},
    },
    [InputSource.Keyboard]: {
      buttons: <Dict<DiscreteInputState<number>>>{},
    },
  };

  constructor() {

    //
    // Listen to Mouse
    //
    window.addEventListener(
      'mousedown',
      (event) => {
        event.preventDefault();
        this.recordInput({
          source: InputSource.Mouse,
          button: event.button,
          value: 1,
        });
      },
      true,
    );
    window.addEventListener(
      'mouseup',
      (event) => {
        event.preventDefault();
        this.recordInput({
          source: InputSource.Mouse,
          button: event.button,
          value: 0,
        });
      },
      true,
    );
    window.addEventListener(
      'mousemove',
      (event) => {
        event.preventDefault();
        this.state.mouse.position.set(
          event.x,
          event.y,
        );
      },
      true,
    );
    const lockDownKeyInput = (event: KeyboardEvent) => {
      // @ts-ignore
      if (event.target.localName !== 'input') {
        if (!event.repeat) {
          if (this._uniqMappedKeys.includes(event.code)) {
            event.preventDefault();
          }
          return true;
        }
      }
      return false;
    }

    //
    // Listen to Keyboard
    //
    window.addEventListener(
      'keydown',
      (event) => {
        if (lockDownKeyInput(event)) {
          this.recordInput({
            source: InputSource.Keyboard,
            button: event.code,
            value: 1,
          });
        }
      },
      true,
    );
    window.addEventListener(
      'keyup',
      (event) => {
        if (lockDownKeyInput(event)) {
          this.recordInput({
            source: InputSource.Keyboard,
            button: event.code,
            value: 0,
          });
        }
      },
      true,
    );

    //
    // Listen to Gamepads
    //
    let latestGamepadTimestamp = 0;
    const pollGamepads = () => {
      let gamepads = navigator.getGamepads();
      gamepads.forEach(gamepad => {
        // New input from the game pad
        if (
          gamepad &&
          gamepad.connected &&
          gamepad.timestamp > latestGamepadTimestamp
        ) {
          latestGamepadTimestamp = gamepad.timestamp;
          const {
            axisDeadZone,
          } = _settings;

          for (let index = 0; index < gamepad.buttons.length; ++index) {
            let buttonState = gamepad.buttons[index];
            let value = (
              buttonState?.value ||
              // @ts-ignore
              (!isNaN(buttonState) ? <number>buttonState : 0)
            )
            value = value > axisDeadZone ? value : 0;
            this.recordInput({
              source: InputSource.Gamepad,
              button: index,
              value,
            });
          }
          
          for (let index = 0; index < gamepad.axes.length; ++index) {
            let value = gamepad.axes[index];
            const valuePos = value > axisDeadZone ? value : 0;
            const valueNeg = value < -axisDeadZone ? value : 0;
            value = valuePos || valueNeg;

            this.recordInput({
              source: InputSource.Gamepad,
              button: `axis${index}`,
              value,
            });
            this.recordInput({
              source: InputSource.Gamepad,
              button: `axis${index}pos`,
              value: valuePos,
            });
            this.recordInput({
              source: InputSource.Gamepad,
              button: `axis${index}neg`,
              value: valueNeg,
            });
          }
        }
      });

      window.requestAnimationFrame(() => pollGamepads());
    }
    pollGamepads();
  }

  public recordInput = ({
    source,
    button,
    value,
  }: DeltaInput) => {
    const discreteInput = <DiscreteInputState<number>>(
      this.state[source].buttons[button] ||
      {
        toggled: false,
        value: 0,
      }
    );
    if (value !== discreteInput?.value) {
      this.state.lastSource = source;
      discreteInput.toggled = (
        (
          !!discreteInput.value &&
          !value
        ) ||
        (
          !discreteInput.value &&
          !!value
        )
      );
      discreteInput.value = value;
      this.state[source].buttons[button] = discreteInput;
    }
  }

  public isActive = (action: InputAction) => {
    {
      const mapping = this.actionMappings.touch[action];
      // Touch input buttons are determined by the number of points of contact
      if (
        mapping &&
        mapping.includes(this.state.touch.positions.length)
      ) {
        return 1;
      }
    }

    const sources = [
      InputSource.Mouse,
      InputSource.Gamepad,
      InputSource.Keyboard,
    ];

    for (let indexSource = 0; indexSource < sources.length; ++indexSource) {
      const source = sources[indexSource];
      const mapping = this.actionMappings[source][action];
      if (mapping) {
        const entries = Object.entries(this.state[source].buttons)
          .filter(([button, {value}]) => value && mapping.includes(button));
        if (entries.length) {
          const value = entries.reduce((result, [, {value}]) => {
            // Square comparison is faster than abs() comparison
            result = (result * result) > (value * value) ? result : value;
            return result;
          }, 0);
          return value;
        }
      }
    }
  
    return 0;
  }

  public isActiveStart = (action: InputAction) => {
    {
      // TODO: properly implement
      const mapping = this.actionMappings.touch[action];
      // Touch input buttons are determined by the number of points of contact
      if (
        mapping &&
        mapping.includes(this.state.touch.positions.length)
      ) {
        return 1;
      }
    }

    const sources = [
      InputSource.Mouse,
      InputSource.Gamepad,
      InputSource.Keyboard,
    ];

    for (let indexSource = 0; indexSource < sources.length; ++indexSource) {
      const source = sources[indexSource];
      const mapping = this.actionMappings[source][action];
      if (mapping?.length) {
        const entries = Object.entries(this.state[source].buttons)
          .filter(([button, {toggled, value}]) => toggled && value && mapping.includes(button));
        if (entries.length) {
          const value = entries.reduce((result, [, {value}]) => {
            // Square comparison is faster than abs() comparison
            result = (result * result) > (value * value) ? result : value;
            return result;
          }, 0);
          return value;
        }
      }
    }
  
    return 0;
  }

  public isActiveEnd = (action: InputAction) => {
    {
      // TODO: properly implement
      const mapping = this.actionMappings.touch[action];
      // Touch input buttons are determined by the number of points of contact
      if (
        mapping &&
        mapping.includes(this.state.touch.positions.length)
      ) {
        return true;
      }
    }
    
    const sources = [
      InputSource.Mouse,
      InputSource.Gamepad,
      InputSource.Keyboard,
    ];

    for (let indexSource = 0; indexSource < sources.length; ++indexSource) {
      const source = sources[indexSource];
      const mapping = this.actionMappings[source][action];
      if (mapping) {
        const entries = Object.entries(this.state[source].buttons)
          .filter(([button]) => mapping.includes(button));

        // If at least one mapped input was toggled off this frame and all mapped 
        //   inputs have a value of 0, then the input was deactivated this frame
        if (
          entries.length &&
          entries.some(([, {toggled}]) => toggled) &&
          entries.every(([, {value}]) => !value)
        ) {
          return true;
        }
      }
    }
  
    return false;
  }

  public isAnyActive = () => {
    return (
      !!this.state.touch.positions.length ||
      [
        InputSource.Mouse,
        InputSource.Gamepad,
        InputSource.Keyboard,
      ].some(source => {
        return Object.values(this.state[source].buttons)
          .some(({value}) => !!value);
      })
    );
  }

  public isAnyActiveStart = () => {
    return (
      this.state.touch.positions.length > this.state.touch.prevPositions.length ||
      [
        InputSource.Mouse,
        InputSource.Gamepad,
        InputSource.Keyboard,
      ].some(source => {
        return Object.values(this.state[source].buttons)
          .some(({toggled, value}) => toggled && !!value);
      })
    );
  }

  public isAnyActiveEnd = () => {
    return (
      this.state.touch.positions.length < this.state.touch.prevPositions.length ||
      [
        InputSource.Mouse,
        InputSource.Gamepad,
        InputSource.Keyboard,
      ].some(source => {
        return Object.values(this.state[source].buttons)
          .some(({toggled, value}) => toggled && !value);
      })
    );
  }

  public resetToggles = () => {
    Object.values(this.state.mouse.buttons)
      .forEach(discreteInput => discreteInput.toggled = false);
    Object.values(this.state.gamepad.buttons)
      .forEach(discreteInput => discreteInput.toggled = false);
    Object.values(this.state.keyboard.buttons)
      .forEach(discreteInput => discreteInput.toggled = false);
  }
}