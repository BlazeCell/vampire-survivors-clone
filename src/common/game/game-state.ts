import { GameObject } from 'src/common/game/game-object';
import { InputContext } from 'src/common/input';
import { GameScene } from 'src/common/rendering/game-scene';
import { Dict } from 'src/common/utils/ts-utils';
import { CharacterData } from 'src/data/game-data/character-data/character-data';
import { Scene } from 'three';

export type PerfMeasure = {
  records: number[],
  high: number,
  average: number,
  low: number,
}

export type GameState = {
  context: InputContext,
  isWindowHidden: boolean,
  isPaused: boolean,
  deltaTime: number,
  timeScale: number,
  unscaledDeltaTime: number,
  elapsedTime: number,
  fps: number,
  perfs: Dict<PerfMeasure>,
  activeScene: GameScene,
  debugScene: Scene,
  playerData: CharacterData,
  player: GameObject,
  viewport: {
    width: number,
    height: number,
    aspect: number,
  },
  debugMode: boolean,
  perfAddRecord: (name: string, record: number) => void,
}

export const durationCloseFull = 0.5;
export const durationOpenFull = 0.45;
export const durationFlipFull = 0.4;