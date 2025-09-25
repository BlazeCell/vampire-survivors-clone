import { Dict } from 'src/common/utils/ts-utils';
import { Vector2 } from 'three';
import { EnemyCharacterName, enemyCharacterData } from './character-data/enemy-data';
import { PrefabRecycler } from 'src/common/data-structures/prefab-recycler';

type WaveData = {
  character: PrefabRecycler,
  start: number,
  end: number,
  maxCount: number,
  pulseCount: number,
  pulseInterval: number,
}

type StageData = {
  name: StageName,
  mapPos: Vector2,
  previewImage: string,
  waves: WaveData[],
}

export const StageName = {
  TestStage1: 'Test Stage 1',
  TestStage2: 'Test Stage 2',
  TestStage3: 'Test Stage 3',
  TestStage4: 'Test Stage 4',
  TestStage5: 'Test Stage 5',
  TestStage6: 'Test Stage 6',
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type StageName = typeof StageName[keyof typeof StageName];

export const stageData = <Dict<StageData>>{
  [StageName.TestStage1]: {
    name: StageName.TestStage1,
    mapPos: new Vector2(50, 50),
    previewImage: '[unset]',
    waves: [
      {
        character: enemyCharacterData[EnemyCharacterName.Dummy],
        start: 0,
        end: 60,
        maxCount: 100,
        pulseCount: 5,
        pulseInterval: 3,
      },
      {
        character: enemyCharacterData[EnemyCharacterName.Dummy],
        start: 60,
        end: 300,
        maxCount: 1000,
        pulseCount: 50,
        pulseInterval: 5,
      },
    ],
  },
  [StageName.TestStage2]: {
    name: StageName.TestStage2,
    mapPos: new Vector2(150, 100),
    previewImage: '[unset]',
    waves: [
      {
        character: enemyCharacterData[EnemyCharacterName.Dummy],
        start: 0,
        end: 60,
        maxCount: 100,
        pulseCount: 5,
        pulseInterval: 3,
      },
      {
        character: enemyCharacterData[EnemyCharacterName.Dummy],
        start: 60,
        end: 300,
        maxCount: 1000,
        pulseCount: 50,
        pulseInterval: 5,
      },
    ],
  },
  [StageName.TestStage3]: {
    name: StageName.TestStage3,
    mapPos: new Vector2(100, 200),
    previewImage: '[unset]',
    waves: [
      {
        character: enemyCharacterData[EnemyCharacterName.Dummy],
        start: 0,
        end: 60,
        maxCount: 100,
        pulseCount: 5,
        pulseInterval: 3,
      },
      {
        character: enemyCharacterData[EnemyCharacterName.Dummy],
        start: 60,
        end: 300,
        maxCount: 1000,
        pulseCount: 50,
        pulseInterval: 5,
      },
    ],
  },
  [StageName.TestStage4]: {
    name: StageName.TestStage4,
    mapPos: new Vector2(400, 400),
    previewImage: '[unset]',
    waves: [
      {
        character: enemyCharacterData[EnemyCharacterName.Dummy],
        start: 0,
        end: 60,
        maxCount: 100,
        pulseCount: 5,
        pulseInterval: 3,
      },
      {
        character: enemyCharacterData[EnemyCharacterName.Dummy],
        start: 60,
        end: 300,
        maxCount: 1000,
        pulseCount: 50,
        pulseInterval: 5,
      },
    ],
  },
  [StageName.TestStage5]: {
    name: StageName.TestStage5,
    mapPos: new Vector2(450, 500),
    previewImage: '[unset]',
    waves: [
      {
        character: enemyCharacterData[EnemyCharacterName.Dummy],
        start: 0,
        end: 60,
        maxCount: 100,
        pulseCount: 5,
        pulseInterval: 3,
      },
      {
        character: enemyCharacterData[EnemyCharacterName.Dummy],
        start: 60,
        end: 300,
        maxCount: 1000,
        pulseCount: 50,
        pulseInterval: 5,
      },
    ],
  },
  [StageName.TestStage6]: {
    name: StageName.TestStage6,
    mapPos: new Vector2(500, 550),
    previewImage: '[unset]',
    waves: [
      {
        character: enemyCharacterData[EnemyCharacterName.Dummy],
        start: 0,
        end: 60,
        maxCount: 100,
        pulseCount: 5,
        pulseInterval: 3,
      },
      {
        character: enemyCharacterData[EnemyCharacterName.Dummy],
        start: 60,
        end: 300,
        maxCount: 1000,
        pulseCount: 50,
        pulseInterval: 5,
      },
    ],
  },
}
