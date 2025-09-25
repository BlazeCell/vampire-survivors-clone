import { cloneDeep } from 'lodash-es';
import { Expand } from 'src/common/utils/ts-utils';
import { CharacterStats } from 'src/data/game-data/character-data/character-data';
import { Behavior } from 'src/common/game/behavior';
import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';

type CharacterOptions = Partial<CharacterStats>;
export type CharacterProps = Expand<Required<CharacterOptions> & {
  isHealthy: boolean,
  health: number,
  dampening: number,
  frostening: number,
  repulsening: number,
  repulsionSource: GameObject,
  shields: number,
  repulses: number,
}>;

export class BehaviorCharacter extends Behavior {
  private props: CharacterProps;
  constructor(
    options: CharacterOptions,
  ) {
    super();
    let {
      healthMax = 10,
      shieldsMax = 0,
      repulsesMax = 0,
      ...rest
    } = options;

    this.props = {
      exp: 0,
      level: 1,
      moveSpeed: 100,
      healthMax,
      healthRegen: 0,
      shieldsMax,
      shieldsRegen: 0,
      repulsionPriority: 0,
      repulsesMax,
      repulsesRegen: 0,
      armor: 0,
      knockbackResist: 0,
      dampeningResist: 0,
      frostResist: 0,
      revives: 0,
      luck: 1,
      growth: 1,
      greed: 1,
      domain: 0,
      power: 1,
      piercing: 0,
      knockback: 1,
      area: 1,
      duration: 1,
      projectileSpeed: 1,
      precision: 1,
      attackSpeed: 1,
      volleyAmount: 0,
      volleySpeed: 1,
      viciousness: 1,
      ...rest,
      isHealthy: true,
      health: healthMax,
      dampening: 0,
      frostening: 0,
      repulsening: 0,
      repulsionSource: null,
      shields: shieldsMax,
      repulses: repulsesMax,
    };
  }

  compose = (object: GameObject, state: GameState) => {
    object.behaviorProps.character = cloneDeep(this.props);
  }
  reclaim = (object: GameObject, state: GameState) => {
    delete object.behaviorProps.character;
  }
  update = (object: GameObject, state: GameState) => {
    const character = <CharacterProps>object.behaviorProps.character;
    character.health   = Math.min(character.health   + character.healthRegen   * state.deltaTime, character.healthMax);
    character.shields  = Math.min(character.shields  + character.shieldsRegen  * state.deltaTime, character.shieldsMax);
    character.repulses = Math.min(character.repulses + character.repulsesRegen * state.deltaTime, character.repulsesMax);
  }
  static damageCharacter = (object: GameObject, state: GameState, damage: number) => {
    const character = <CharacterProps>object.behaviorProps.character;
    damage *= (1 - character.armor);
    character.health -= damage;
    if (character.health <= 0) {
      character.isHealthy = false;
      object.pendReclaimSelf();
    }
    return !character.isHealthy; // Is character dying
  }
  static healCharacter = (object: GameObject, state: GameState, recovery: number) => {
    const character = <CharacterProps>object.behaviorProps.character;
    const prevHealth = character.health;
    character.health = Math.min(character.health + recovery, character.healthMax);
    if (
      prevHealth <= 0 &&
      character.health > 0
    ) {
      character.isHealthy = true;
      object.unpendReclaimSelf();
    }
    return character.isHealthy; // Is character living
  }
}
