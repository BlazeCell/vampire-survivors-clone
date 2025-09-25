import { BehaviorSubject, Observable, Subject, distinctUntilChanged, map } from 'rxjs';
import { GameState, PerfMeasure } from 'src/common/game/game-state';
import { InputContext } from 'src/common/input';
import { Dict, Expand } from 'src/common/utils/ts-utils';
import { ServiceInput } from 'src/state/services/service-input';
import { Clock, Scene } from 'three';
import Container, { Service } from 'typedi';

type InputContextState = Expand<{
  state: GameState,
  input: ServiceInput,
}>;

const _input = Container.get(ServiceInput);

const unlimitedFPS = true;
const requestNextFrame = unlimitedFPS ? window.setTimeout : window.requestAnimationFrame;

let perfPrev = performance.now();

@Service()
export class ServiceApp {
  constructor() {
    document.addEventListener('visibilitychange', async () => {
      this.state.isWindowHidden = document.visibilityState !== 'visible';
      console.log('visibilityState', document.visibilityState);
    });
    this.pushFrame();
  }

  private clock = new Clock(true);

  private _contexts$: Dict<Subject<InputContextState>> = {
    [InputContext.PreGame]: new Subject<InputContextState>(),
    [InputContext.Menu]: new Subject<InputContextState>(),
    [InputContext.Stage]: new Subject<InputContextState>(),
    [InputContext.Capture]: new Subject<InputContextState>(),
  };
  public readonly contexts$: Dict<Observable<InputContextState>> = {
    [InputContext.PreGame]: this._contexts$[InputContext.PreGame],
    [InputContext.Menu]: this._contexts$[InputContext.Menu],
    [InputContext.Stage]: this._contexts$[InputContext.Stage],
    [InputContext.Capture]: this._contexts$[InputContext.Capture],
  };

  private pushFrame = () => requestNextFrame(() => {
    this.pushFrame();

    const perfNow = performance.now();
    this.state.perfAddRecord('push frame', perfNow - perfPrev);
    perfPrev = perfNow;
    
    const timeScale = (
      this.state.isWindowHidden ||
      this.state.isPaused
    ) ? 0 : this.state.timeScale;

    let deltaTime = this.clock.getDelta();
    this.state.unscaledDeltaTime = deltaTime;
    deltaTime = deltaTime * timeScale;
    this.state.deltaTime = deltaTime
    this.state.elapsedTime += deltaTime;

    this.fpsTime += deltaTime;
    if (this.fpsTime > this.fpsDelay) {
      this.fpsTime %= this.fpsDelay;
      this.state.fps = deltaTime ? 1 / deltaTime : 0;

      // Summarize performance records
      Object.values(this.state.perfs).forEach(measure => {
        if (measure.records.length > 0) {
          measure.high = Number.NEGATIVE_INFINITY;
          measure.low = Number.POSITIVE_INFINITY;
          measure.average = 0;
  
          const recordCount = measure.records.length;
  
          while (measure.records.length) {
            const record = measure.records.pop();
            measure.high = Math.max(measure.high, record);
            measure.low = Math.min(measure.low, record);
            measure.average += record;
          }
  
          measure.average /= recordCount;
        }
      });
    }

    this._contexts$[this.state.context].next({
      state: this.state,
      input: _input,
    });
    _input.resetToggles();

    this._$.next(this.state);
  });

  private fpsDelay = 0.5;
  private fpsTime = 0;

  private state: GameState = {
    context: InputContext.PreGame,
    isWindowHidden: false,
    isPaused: false,
    deltaTime: 0,
    timeScale: 1,
    unscaledDeltaTime: 0,
    elapsedTime: 0,
    fps: 0,
    perfs: {},
    activeScene: null,
    debugScene: new Scene(),
    playerData: null,
    player: null,
    viewport: {
      width: 1,
      height: 1,
      aspect: 1,
    },
    debugMode: true,
    perfAddRecord: (name: string, record: number) => {
      let measure = this.state.perfs[name];
      if (!measure) {
        measure = this.state.perfs[name] = <PerfMeasure>{
          records: [],
          high: null,
          average: null,
          low: null,
        }
      }
      measure.records.push(record);
    },
  };

  private _$ = new BehaviorSubject(this.state);
  public $ = this._$.asObservable();
  public debug$ = this.$.pipe(
    map(state => {
      let debug = {
        viewport: state.viewport,
        input: _input.state,
      };
      return JSON.stringify(debug, null, 2);
    }),
    distinctUntilChanged(),
  );

  public getState = () => {
    return this._$.value;
  }

  public set(delta: Partial<GameState>) {
    for (let key in delta) {
      //@ts-ignore
      this.state[key] = delta[key];
    }
  }
}