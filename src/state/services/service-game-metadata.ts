import { cloneDeep, merge } from 'lodash-es';
import { ReplaySubject } from 'rxjs';
import { TrinketStats } from 'src/common/equipment';
import { GameScene } from 'src/common/rendering/game-scene';
import { DeepPartial, Dict } from 'src/common/utils/ts-utils';
import { PlayerCharacterName } from 'src/data/game-data/character-data/player-data';
import { StageName } from 'src/data/game-data/stage-data';
import { UpgradeMetadata, defaultUpgradeMetadata } from 'src/data/game-data/upgrade-data';
import { ServiceDev } from 'src/state/services/service-dev';
import { SceneTest } from 'src/view/scenes/scene-test';
import Container, { Service } from 'typedi';

type StageMetadata = {
  viewed: boolean,
  unlocked: boolean,
  scene: GameScene,
}

type CharacterMetadata = {
  viewed: boolean,
  timePlayed: number,
  playCount: number,
  deathCount: number,
  enemyKillCount: number,
  expCount: number,
}

type ModifierMetadata = {
  speed?: {
    viewed: boolean,
    value: number,
    options: number[],
  }
}

type GameMetadata = {
  stages: Dict<StageMetadata>,
  characters: Dict<CharacterMetadata>,
  upgrades: Dict<UpgradeMetadata>,
  modifiers: ModifierMetadata,
  weapons: Dict<boolean>,
  stageSelected: string,
  playerSelected: string,
  upgradeNetBonus: TrinketStats,
  upgradePoints: number,
}

const defaultGameMetadata = <GameMetadata>{
  stages: {
    [StageName.TestStage1]: {
      viewed: false,
      unlocked: true,
      scene: new SceneTest(),
    },
    [StageName.TestStage2]: {
      viewed: false,
      unlocked: true,
      scene: new SceneTest(),
    },
    [StageName.TestStage3]: {
      viewed: false,
      unlocked: true,
      scene: new SceneTest(),
    },
    [StageName.TestStage4]: {
      viewed: false,
      unlocked: true,
      scene: new SceneTest(),
    },
    [StageName.TestStage5]: {
      viewed: false,
      unlocked: true,
      scene: new SceneTest(),
    },
    [StageName.TestStage6]: {
      viewed: false,
      unlocked: true,
      scene: new SceneTest(),
    },
  },
  characters: {
    [PlayerCharacterName.GigaGuy]: {
      viewed: false,
      timePlayed: 0,
      playCount: 0,
      deathCount: 0,
      enemyKillCount: 0,
      expCount: 0,
    },
  },
  upgrades: defaultUpgradeMetadata,
  modifiers: {
    speed: {
      viewed: false,
      value: 1,
      options: [
        1,
        1.5,
        2.0,
      ],
    }
  },
  weapons: {},
  stageSelected: StageName.TestStage2,
  playerSelected: PlayerCharacterName.GigaGuy,
  upgradeNetBonus: {},
  upgradePoints: 9999999,
}


const _dev = Container.get(ServiceDev);

@Service()
export class ServiceGameMetadata {
  constructor() {
    this.load();
  }

  private _metadata: GameMetadata;
  private _$ = new ReplaySubject<GameMetadata>();
  public $ = this._$.asObservable();

  public getMetadata() {
    return cloneDeep(this._metadata);
  }

  load = () => {
    this._metadata = cloneDeep(defaultGameMetadata);

    const devState = _dev.getState();
    // TODO: load metadata from file
    this._metadata = merge(this._metadata, {});

    // Override data with dev config
    if (devState.recordedStageId) {
      this._metadata.stageSelected = devState.recordedStageId;
      this._metadata.playerSelected = devState.recordedCharacterId;

      setTimeout(() => {
        import('src/state/services/service-menu-mission').then(({ ServiceMenuMission }) => {
          const _menuMission = Container.get(ServiceMenuMission);
          _menuMission.startMission();
        });
      }, 0);
    }
    
    this._$.next(this._metadata);
  }

  update = (delta: DeepPartial<GameMetadata>) => {
    this._metadata = merge(this._metadata, delta);
    // TODO: save metadata to file
    this._$.next(this._metadata);
  }
}