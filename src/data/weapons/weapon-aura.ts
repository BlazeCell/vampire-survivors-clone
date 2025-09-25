import { clone } from 'lodash-es';
import { CollisionLayer } from 'src/common/constants';
import { PrefabRecycler } from 'src/common/data-structures/prefab-recycler';
import { WeaponStats } from 'src/common/equipment';
import { BehaviorColliderCircle, ColliderPropsCircle } from 'src/common/game/collision';
import { GameObject, PrefabNode } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { spriteAtlas } from 'src/data/generated/sprite-atlas';
import { Weapon } from 'src/data/weapons/weapon';
import { BehaviorDamageSource, DamageSourceProps } from 'src/state/behaviors/behavior-damage-source';
import { BehaviorSpriteInstance, RenderLayer } from 'src/state/behaviors/behavior-sprite-instance';
import { Vector4 } from 'three';

type AttackProps = {
  interp: number,
}

const prefabAttack_Aura: PrefabNode = {
  name: 'Attack Aura',
  behaviors: [
    new BehaviorSpriteInstance({
      isStatic: false,
      frame: spriteAtlas.frames.general_debugCircle_100,
      color: new Vector4(1, 1, 1, 0.3),
      layer: RenderLayer.PlayerProjectile,
    }),
    new BehaviorColliderCircle({
      layer: CollisionLayer.PlayerProjectile,
      radius: 50,
      isStatic: false,
      isKinematic: true,
      // boundsColor: true,
    }),
    new BehaviorDamageSource<AttackProps>({
      onReset: (props, object) => {
        const {
          stats,
          data,
        } = props;
        const collider = <ColliderPropsCircle>object.behaviorProps.collider;

        data.interp = 0.0;

        let scale = 0.1 + 0.9 * data.interp;
        collider.radius = scale * stats.area;
        scale *= (stats.area / 50);
        object.scale.x = scale;
        object.scale.y = scale;
      },
      onUpdate: (props, object, state) => {
        const {
          stats,
          data,
        } = props;
        const collider = <ColliderPropsCircle>object.behaviorProps.collider;

        data.interp = Math.min(1.0, data.interp + state.deltaTime / stats.duration);

        let scale = 0.1 + 0.9 * data.interp;
        collider.radius = scale * stats.area;
        scale *= (stats.area / 50); 
        object.scale.x = scale;
        object.scale.y = scale;
      },
    })
  ],
};

const recyclerAttack_Aura = new PrefabRecycler(prefabAttack_Aura);

export const weaponAura = new Weapon({
  name: 'Aura',
  description: 'An aura that continuously damages enemies',
  levels: [
    {
      power: 2,
      piercing: 1000,
      knockback: 10,
      area: 200,
      duration: 0.2,
      projectileSpeed: 0,
      precision: 0,
      attackSpeed: 2,
      volleyAmount: 1,
      volleySpeed: 10,
      viciousness: 0.5,
    },
    {
      power: 2,
      area: 20,
    },
    {
      power: 2,
      area: 20,
    },
    {
      power: 2,
      area: 20,
    },
    {
      power: 2,
      area: 20,
    },
    {
      power: 2,
      area: 20,
    },
    {
      power: 2,
      area: 20,
    },
    {
      power: 2,
      area: 20,
    },
  ],
  launchVolleyShot: (object: GameObject, state: GameState, stats: WeaponStats) => {
    const attack = recyclerAttack_Aura.compose(object, state);
    attack.rawPos.set(0, 0);
    attack.updateMatrixWorld(true);
    const damageSource = <DamageSourceProps<{}>>attack.behaviorProps.damageSource;
    damageSource.source = object;
    damageSource.stats = clone(stats);
    damageSource.reset();
  },
});
