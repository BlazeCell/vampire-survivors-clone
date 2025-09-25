import { clone, flatten } from 'lodash-es';
import { CollisionLayer, CollisionLayerSourceToProjectile } from 'src/common/constants';
import { PrefabRecycler } from 'src/common/data-structures/prefab-recycler';
import { WeaponStats } from 'src/common/equipment';
import { BehaviorColliderCircle, ColliderProps, ColliderPropsCircle } from 'src/common/game/collision';
import { GameObject, PrefabNode } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { Vec2, Vec3 } from 'src/common/utils/three-utils';
import { spriteAtlas } from 'src/data/generated/sprite-atlas';
import { Weapon } from 'src/data/weapons/weapon';
import { BehaviorDamageSource, DamageSourceProps } from 'src/state/behaviors/behavior-damage-source';
import { BehaviorLineDebugger } from 'src/state/behaviors/behavior-line-debugger';
import { BehaviorPointLight, PointLightProps } from 'src/state/behaviors/behavior-point-light';
import { BehaviorSpriteInstance, RenderLayer } from 'src/state/behaviors/behavior-sprite-instance';
import { BehaviorTargeting, TargetingProps } from 'src/state/behaviors/behavior-targeting';
import { groupsCollidersByLayer } from 'src/state/state-groups';
import { Box2, Color, Vector2, Vector4 } from 'three';
import { DEG2RAD } from 'three/src/math/MathUtils';
import { rotateToward } from '../../common/utils/three-utils';

const pos2 = new Vector2();
const box2 = new Box2();

type AttackProps = {
}

type TargetingData = {
  center: Vec2,
  radius: number,
}

const prefabAttack_BoltBarrage: PrefabNode = {
  name: 'Attack Bolt Barrage',
  behaviors: [
    new BehaviorSpriteInstance({
      isStatic: false,
      frame: spriteAtlas.frames.general_debugCircle_100,
      color: new Vector4(1, 1, 1, 1),
      layer: RenderLayer.PlayerProjectile,
    }),
    new BehaviorColliderCircle({
      layer: CollisionLayer.PlayerProjectile,
      radius: 3,
      isStatic: false,
      isKinematic: true,
    }),
    new BehaviorPointLight({
      range: 33,
    }),
    new BehaviorTargeting<TargetingData>({
      updateData: (object: GameObject) => {
        const { victimRecords } = <DamageSourceProps<AttackProps>>object.behaviorProps.damageSource;
        const targeting = <TargetingProps<TargetingData>>object.behaviorProps.targeting;
        pos2.copy(object.dir).multiplyScalar(targeting.data.radius);
        pos2.add(object.rawWorldPos);
        targeting.data.center = Vec2(pos2.x, pos2.y);

        // Invalidate the target if it's already been hit
        if (targeting.target && victimRecords.some(x => x.object === targeting.target)) {
          targeting.target = null;
        }
      },
      getValidTargets: ({ radius }, object: GameObject) => {
        const {
          source,
          victimRecords
        } = <DamageSourceProps<AttackProps>>object.behaviorProps.damageSource;

        box2.min.copy(pos2).subScalar(radius);
        box2.max.copy(pos2).addScalar(radius);

        const validLayers = [
          CollisionLayer.Player,
          CollisionLayer.Enemy,
        ].filter(layer => (<ColliderProps>source.behaviorProps.collider).layer !== layer);

        const targets = flatten(validLayers.map(layer => groupsCollidersByLayer[layer].cullByBox(box2)
          .filter(target => !victimRecords.some(x => x.object === target))));

        return targets;
      },
      rankTarget: ({ center }, target: GameObject) => {
        return pos2.copy(target.rawWorldPos).distanceToSquared(center);
      },
    }),
    new BehaviorDamageSource<AttackProps>({
      onReset: (props, object) => {
        const {
          source,
          stats,
        } = props;

        const layerSource = (<ColliderProps>source.behaviorProps.collider).layer;

        const collider = <ColliderPropsCircle>object.behaviorProps.collider;
        const light = <PointLightProps>object.behaviorProps.pointLight;
        collider.radius = stats.area * 0.5;
        collider.layer = CollisionLayerSourceToProjectile[layerSource];
        light.range = stats.area * 0.5 + 50;
        const objScale = stats.area / 100;
        object.scale.x = objScale;
        object.scale.y = objScale;

        const color = Vec3(
          Math.random(),
          Math.random(),
          Math.random(),
        );
        while (color.x + color.y + color.z < 0.5) {
          color.x = Math.random();
          color.y = Math.random();
          color.z = Math.random();
        }
        light.color = color;

        const precision = stats.precision = Math.min(stats.precision, 1);

        const angleRange = (180 - 90 * precision) * DEG2RAD;
        // -0.5 to 0.5 of angleRange
        const angleRand = (0.5 - Math.random()) * angleRange;
        let angleDir = Math.atan2(
          source.dir.y,
          source.dir.x
        );
        angleDir += angleRand;

        object.rawPos.copy(source.rawWorldPos);
        object.dir.set(
          Math.cos(angleDir),
          Math.sin(angleDir),
        );

        const targeting = <TargetingProps<TargetingData>>object.behaviorProps.targeting;
        const radius = stats.projectileSpeed * precision * 200;
        targeting.data.radius = radius;
        targeting.maxRank = radius * radius;
      },
      onUpdate: (props, object, state) => {
        const {
          stats,
        } = props;

        const {
          projectileSpeed,
          precision,
        } = stats;

        const {
          target,
        } = <TargetingProps<TargetingData>>object.behaviorProps.targeting;

        const deltaTime = state.deltaTime;

        if (target) {
          const angleMaxDelta = deltaTime * 180 * projectileSpeed * precision * DEG2RAD;

          pos2.copy(target.rawWorldPos)
            .sub(object.rawWorldPos);
          rotateToward(object.dir, pos2, angleMaxDelta)
        }

        object.rawPos.x += object.dir.x * projectileSpeed;
        object.rawPos.y += object.dir.y * projectileSpeed;
      },
    }),
    new BehaviorLineDebugger({
      getLines: (object, state) => {
        const targeting = <TargetingProps<TargetingData>>object.behaviorProps.targeting;

        const series = [];

        if (targeting.data.center) {
          const {
            center,
            radius,
          } = targeting.data;
          series.push(
          {
            points: [
              Vec2(center.x - radius, center.y + radius),
              Vec2(center.x + radius, center.y + radius),
              Vec2(center.x + radius, center.y - radius),
              Vec2(center.x - radius, center.y - radius),
              Vec2(center.x - radius, center.y + radius),
            ],
            color: new Color(0, 0, 1),
          });
        }

        if (targeting.target) {
          series.push({
            points: [
              object.rawWorldPos,
              targeting.target.rawWorldPos,
            ],
            color: new Color(1, 0, 0),
          });
        }

        return series;
      },
    }),
  ],
};

const recyclerAttack_BoltBarrage = new PrefabRecycler(prefabAttack_BoltBarrage);

export const weaponBoltBarrage = new Weapon({
  name: 'Bolt Barrage',
  description: 'Launches a barrage of bolts with weak homing',
  levels: [
    {
      power: 0,
      piercing: 1,
      knockback: 2,
      area: 6,
      duration: 2,
      projectileSpeed: 2,
      precision: 0.25,
      attackSpeed: 2.0,
      volleyAmount: 3,
      volleySpeed: 1,
      viciousness: 0.5,
    },
    {
      projectileSpeed: 40,
      volleyAmount: 1,
    },
    {
      precision: 0.25,
      volleyAmount: 1,
    },
    {
      area: 5,
      power: 1,
      volleyAmount: 1,
    },
    {
      projectileSpeed: 40,
      volleyAmount: 1,
    },
    {
      precision: 0.25,
      volleyAmount: 1,
    },
    {
      projectileSpeed: 40,
      volleyAmount: 1,
    },
    {
      area: 5,
      power: 1,
      volleyAmount: 1,
    },
  ],
  launchVolleyShot: (object: GameObject, state: GameState, stats: WeaponStats) => {
    const attack = recyclerAttack_BoltBarrage.compose(null, state);
    attack.rawPos.copy(object.rawWorldPos);
    attack.updateMatrixWorld(true);
    const damageSource = <DamageSourceProps<AttackProps>>attack.behaviorProps.damageSource;
    damageSource.source = object;
    damageSource.stats = clone(stats);
    damageSource.reset();
  },
});
