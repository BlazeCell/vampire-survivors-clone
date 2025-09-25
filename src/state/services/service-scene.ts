import { BehaviorSubject } from 'rxjs';
import { GameScene } from 'src/common/rendering/game-scene';
import { Service } from 'typedi';

@Service()
export class ServiceScene {
  private _state = {
    scene: null,
    entryActive: false,
  }
  private _$ = new BehaviorSubject(this._state);
  public $ = this._$.asObservable();

  load = (scene: GameScene) => {
    // The scene will ultimately be passed to Viewport component where 
    //   it will be loaded with a composer and the current game state
    this._state = {
      ...this._state,
      scene,
    };
    this._$.next(this._state);
  }

  toggleEntryActive = (entryActive: boolean) => {
    this._state = {
      ...this._state,
      entryActive,
    };
    this._$.next(this._state);
  }
}