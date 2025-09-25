import { GameObject } from 'src/common/game/game-object';
import { Behavior } from 'src/common/game/behavior';
import { Expand } from 'src/common/utils/ts-utils';
import { defaultWeaponStats, WeaponStats } from 'src/common/equipment';
import { Vector2 } from 'three';
import { ColliderProps } from 'src/common/game/collision';
import { BehaviorCharacter, CharacterProps } from './behavior-character';
import { GameState } from 'src/common/game/game-state';

export const DamageSourceExhaustReason = {
  Duration: 'duration',
  PierceLimit: 'pierce-limit',
  WeaponLogic: 'weapon-logic',
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type DamageSourceExhaustReason = typeof DamageSourceExhaustReason[keyof typeof DamageSourceExhaustReason];

type VictimRecord = {
  object: GameObject,
  time: number,
};

export type DamageSourceProps<T> = Expand<{
  data: T,
  source: GameObject,
  victimRecords: VictimRecord[],
  lifetime: number,
  stats: WeaponStats,
  reset: () => void,
  exhaust: () => void,
}>;

type DamageSourceOptions<T> = Expand<Partial<Omit<DamageSourceProps<T>, 'data' | 'victimRecords' | 'lifetime' | 'reset' | 'exhaust'>> & {
  exhaustByDuration?: boolean,
  onReset?: (props: DamageSourceProps<T>, object: GameObject) => void,
  onUpdate?: (props: DamageSourceProps<T>, object: GameObject, state: GameState) => void,
  onCollision?: (props: DamageSourceProps<T>, state: GameState, collided: GameObject, impactThrust: Vector2) => void,
  onExhaust?: (props: DamageSourceProps<T>, object: GameObject, reason: DamageSourceExhaustReason) => boolean,
  onReclaim?: (props: DamageSourceProps<T>, object: GameObject) => void,
}>;
type DamageSourceSettings<T> = Required<DamageSourceOptions<T>>;

const knockback = new Vector2();

export class BehaviorDamageSource<T> extends Behavior {
  private props: DamageSourceSettings<T>;

  constructor(
    options: Expand<DamageSourceOptions<T>>,
  ) {
    super();
    this.props = {
      source: null,
      stats: { ...defaultWeaponStats },
      exhaustByDuration: true,
      onReset: null,
      onUpdate: null,
      onCollision: null,
      onExhaust: null,
      onReclaim: null,
      ...options,
    };
  }

  exhaust = (object: GameObject, reason: DamageSourceExhaustReason) => {
    const {
      onExhaust,
    } = this.props;

    const props = <DamageSourceProps<T>>object.behaviorProps.damageSource;
    if (
      !onExhaust ||
      onExhaust(props, object, reason)
    ) {
      object.pendReclaimSelf();
    }
  }

  compose = (object: GameObject, state: GameState) => {
    const {
      source,
      stats,
      onReset,
      onCollision,
    } = this.props;

    const props = object.behaviorProps.damageSource = <DamageSourceProps<T>>{
      data: {},
      source,
      victimRecords: [],
      lifetime: 0,
      stats,
      reset: () => {
        onReset && onReset(props, object);
      },
      exhaust: () => {
        this.exhaust(object, DamageSourceExhaustReason.WeaponLogic);
      },
    };

    const collider = <ColliderProps>object.behaviorProps.collider;
    collider.onCollision = (state, collided, impactThrust) => {
      const character = <CharacterProps>collided.behaviorProps.character;
      if (character.isHealthy) {
        const props = <DamageSourceProps<T>>object.behaviorProps.damageSource;
        const otherCollider = <ColliderProps>collided.behaviorProps.collider;

        if (!props.victimRecords.some(x => x.object === collided)) {
          BehaviorCharacter.damageCharacter(collided, state, props.stats.power);
          --props.stats.piercing;

          knockback.copy(impactThrust)
            .normalize()
            .multiplyScalar(props.stats.knockback);
          otherCollider.knockbackVelocity.add(knockback);

          props.victimRecords.push({
            object: collided,
            time: state.elapsedTime,
          });

          onCollision?.(
            props,
            state,
            collided,
            impactThrust,
          );

          if (props.stats.piercing === 0) {
            this.exhaust(object, DamageSourceExhaustReason.PierceLimit);
          }
        }
      }
    };
  }
  reclaim = (object: GameObject, state: GameState) => {
    const {
      onReclaim,
    } = this.props;
    if (onReclaim) {
      const props = <DamageSourceProps<T>>object.behaviorProps.damageSource;
      onReclaim(props, object);
    }
    delete object.behaviorProps.damageSource;
  };
  update = (object: GameObject, state: GameState) => {
    const props = <DamageSourceProps<T>>object.behaviorProps.damageSource;

    // Clean up victim records
    //   All records that are older than the viciousness stat are removed
    let count = props.victimRecords.findIndex(record => state.elapsedTime - record.time < props.stats.viciousness);
    if (count < 0) {
      count = props.victimRecords.length;
    }
    props.victimRecords.splice(0, count);

    const {
      onUpdate,
    } = this.props;
    onUpdate && onUpdate(props, object, state);

    props.lifetime += state.deltaTime;
    if (
      this.props.exhaustByDuration &&
      props.lifetime >= props.stats.duration
    ) {
      this.exhaust(object, DamageSourceExhaustReason.Duration);
    }
  }

}
