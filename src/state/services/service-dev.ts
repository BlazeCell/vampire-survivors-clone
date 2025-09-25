import { BehaviorSubject } from 'rxjs';
import { ItemData } from 'src/common/equipment';
import { Vec2 } from 'src/common/utils/three-utils';
import { DeepPartial } from 'src/common/utils/ts-utils';
import Container, { Service } from 'typedi';

const DEV_STATE = 'DEV_STATE';

type DevState = {
  saveStagePosition: boolean,
  saveStageLevels: boolean,
  saveStageKills: boolean,
  saveStageTime: boolean,

  recordedStageId?: string,
  recordedCharacterId?: string,
  recordedStagePosition?: Vec2,
  recordedStageLevels?: ItemData[],
  recordedStageKills?: number,
  recordedStageTime?: number,

  overrideSpawnCount?: number,
}

const _jsonSavedState = localStorage?.getItem(DEV_STATE);
const _savedState: DevState = _jsonSavedState && JSON.parse(_jsonSavedState);

const _defaultState: DevState = {
  saveStagePosition: false,
  saveStageLevels: false,
  saveStageKills: false,
  saveStageTime: false,
  recordedStageId: null,
  recordedCharacterId: null,
  recordedStagePosition: null,
  recordedStageLevels: null,
  recordedStageKills: null,
  recordedStageTime: null,
  overrideSpawnCount: null,
};

@Service()
export class ServiceDev {
  private _state: DevState = {
    ..._defaultState,
    ..._savedState,
  };

  private _state$ = new BehaviorSubject(this._state);
  public $ = this._state$.asObservable();

  public getState = () => this._state;

  public update = (delta: DeepPartial<DevState>) => {
    this._state = {
      ...this._state,
      ...delta
    } as DevState;
    this._state$.next(this._state);
  }
  
  public recordState = async () => {
    // TODO: perhaps record on an interval
    
    const { ServiceApp } = await import('src/state/services/service-app');
    const _app = Container.get(ServiceApp);
    const gameState = _app.getState();
    
    const { ServiceGameMetadata } = await import('src/state/services/service-game-metadata');
    const _gameMetadata = Container.get(ServiceGameMetadata);
    const gameMetadata = _gameMetadata.getMetadata();

    const saveStageAny = (
      this._state.saveStagePosition ||
      this._state.saveStageLevels ||
      this._state.saveStageKills ||
      this._state.saveStageTime
    )

    if (saveStageAny && gameMetadata) {
      this._state.recordedStageId = gameMetadata.stageSelected;
      this._state.recordedCharacterId = gameMetadata.playerSelected;
    }
    else {
      this._state.recordedStageId = null;
      this._state.recordedCharacterId = null;
    }

    const rawWorldPos = gameState?.player?.rawWorldPos;
    if (this._state.saveStagePosition && rawWorldPos) {
      this._state.recordedStagePosition = {
        x: rawWorldPos.x,
        y: rawWorldPos.y,
      };
    }
    else {
      this._state.recordedStagePosition = null;
    }

    if (this._state.saveStageLevels) {
      this._state.recordedStageLevels = null; // TODO
    }
    else {
      this._state.recordedStageLevels = null;
    }

    if (this._state.saveStageKills) {
      this._state.recordedStageKills = 0; // TODO
    }
    else {
      this._state.recordedStageKills = null;
    }

    if (this._state.saveStageTime) {
      this._state.recordedStageTime = gameState.elapsedTime;
    }
    else {
      this._state.recordedStageTime = null;
    }

    this._state$.next(this._state);

    localStorage?.setItem(DEV_STATE, JSON.stringify(this._state));
  }

  clearRecords = () => {
    localStorage.clear();
    this._state = {
      ..._defaultState,
    };
    this._state$.next(this._state);
  }

  overrideSpawnCount = async (count: number | null) => {
    this._state.overrideSpawnCount = count;

    this._state$.next(this._state);
    localStorage?.setItem(DEV_STATE, JSON.stringify(this._state));

    const { ServiceApp } = await import('src/state/services/service-app');
    const _app = Container.get(ServiceApp);
    const gameState = _app.getState();

    gameState.activeScene.reload(gameState);
  }
}