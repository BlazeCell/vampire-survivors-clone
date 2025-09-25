import { BehaviorSubject, distinctUntilChanged, filter, map } from 'rxjs';
import { CharacterData } from 'src/data/game-data/character-data/character-data';
import { playerCharacterDatas } from 'src/data/game-data/character-data/player-data';
import Container, { Service } from 'typedi';
import { ServiceGameMetadata } from './service-game-metadata';

const _gameMetadata = Container.get(ServiceGameMetadata); 

@Service()
export class ServiceMenuPlayerCharacters {
  private _playerHover$ = new BehaviorSubject<CharacterData>(null);
  public playerHover$ = this._playerHover$.asObservable().pipe(
    distinctUntilChanged(),
  );
  public playerSelect$ = _gameMetadata.$.pipe(
    map(x => playerCharacterDatas[x?.playerSelected]),
    filter(x => !!x),
    distinctUntilChanged(),
  );

  public hoverPlayer = (player: CharacterData) => {
    this._playerHover$.next(player);
  }
  public selectPlayer = (player: CharacterData) => {
    _gameMetadata.update({
      playerSelected: player.name,
    });
  }
}