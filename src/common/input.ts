export const InputContext = {
  PreGame: 'pre-game',
  Menu: 'menu',
  Stage: 'stage',
  Capture: 'capture',
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type InputContext = typeof InputContext[keyof typeof InputContext];

export const InputSource = {
  None: 'none',
  Mouse: 'mouse',
  Touch: 'touch',
  Gamepad: 'gamepad',
  Keyboard: 'keyboard',
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type InputSource = typeof InputSource[keyof typeof InputSource];

// NOTE: camelcase is needed because these strings are used to map object fields elsewhere
export const InputAction = {
  None: 'none',
  Confirm: 'confirm',
  Cancel: 'cancel',
  ToggleMenu: 'toggleMenu',
  Up: 'up',
  Down: 'down',
  Left: 'left',
  Right: 'right',
  Horizontal: 'horizontal',
  Vertical: 'vertical',
  Strafe: 'strafe',
  MoveTo: 'moveTo',
  StrafeTo: 'strafeTo',
  DebugLevelUp: 'debugLevelUp',
  DebugPause: 'debugPause',
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type InputAction = typeof InputAction[keyof typeof InputAction];

export type ActionMapping = {
  // [key in InputAction]: (string | number)[]
  // @ts-ignore
  [InputAction.Confirm]: (string | number)[],
  [InputAction.Cancel]: (string | number)[],
  [InputAction.ToggleMenu]: (string | number)[],
  [InputAction.Up]: (string | number)[],
  [InputAction.Down]: (string | number)[],
  [InputAction.Left]: (string | number)[],
  [InputAction.Right]: (string | number)[],
  [InputAction.Horizontal]: (string | number)[],
  [InputAction.Vertical]: (string | number)[],
  [InputAction.Strafe]: (string | number)[],
  [InputAction.MoveTo]: (string | number)[],
  [InputAction.StrafeTo]: (string | number)[],
};
