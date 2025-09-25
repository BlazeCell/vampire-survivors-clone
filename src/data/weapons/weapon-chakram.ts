import { clone } from 'lodash-es';
import { CollisionLayer } from 'src/common/constants';
import { PrefabRecycler } from 'src/common/data-structures/prefab-recycler';
import { WeaponStats } from 'src/common/equipment';
import { BehaviorColliderCircle, ColliderPropsCircle } from 'src/common/game/collision';
import { GameObject, PrefabNode } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { PathArc, PathLine, PathSeries } from 'src/common/utils/path-series';
import { H_PI, PI, Q_PI, Vec4, openLerp, pointToRenderedPointList, rotateToward } from 'src/common/utils/three-utils';
import { spriteAtlas } from 'src/data/generated/sprite-atlas';
import { Weapon } from 'src/data/weapons/weapon';
import { BehaviorDamageSource, DamageSourceExhaustReason, DamageSourceProps } from 'src/state/behaviors/behavior-damage-source';
import { BehaviorLineDebugger } from 'src/state/behaviors/behavior-line-debugger';
import { BehaviorSpriteInstance, RenderLayer } from 'src/state/behaviors/behavior-sprite-instance';
import { ServiceApp } from 'src/state/services/service-app';
import { ArcCurve, Color, Vector2, Vector4 } from 'three';
import { DEG2RAD } from 'three/src/math/MathUtils';
import Container from 'typedi';

const posA = new Vector2();

const posWedgeA = new Vector2();
const posWedgeB = new Vector2();
const posArcCenter = new Vector2();

type WeaponProps = {
  toggleFlip: number,
}

type VolleyProps = {
  toggleFlip: number,
  interp: number,
  interpCutoff: number,
  path: PathSeries,
}

const _app = Container.get(ServiceApp);

const prefabAttack_Chakram: PrefabNode = {
  name: 'Attack Chakram',
  behaviors: [
    new BehaviorSpriteInstance({
      isStatic: false,
      frame: spriteAtlas.frames.general_debugCircle_100,
      color: Vec4(0.5, 1, 1, 0.8),
      layer: RenderLayer.PlayerProjectile,
    }),
    new BehaviorColliderCircle({
      layer: CollisionLayer.PlayerProjectile,
      radius: 50,
      isStatic: false,
      isKinematic: true,
    }),
    new BehaviorLineDebugger({
      getLines: (object, state) => {
        const damageSource = <DamageSourceProps<VolleyProps>>object.behaviorProps.damageSource;

        return [
          {
            points: damageSource?.data?.path?.getRenderPoints() || [],
            color: new Color(0, 1, 0),
          },
          {
            points: pointToRenderedPointList(posArcCenter),
            color: new Color(0, 0, 1),
          },
          {
            points: pointToRenderedPointList(posWedgeA),
            color: new Color(1, 0, 0),
          },
          {
            points: pointToRenderedPointList(posWedgeB),
            color: new Color(1, 0, 0),
          },
        ];
      },
    }),
    new BehaviorDamageSource<VolleyProps>({
      exhaustByDuration: false,
      onReset: (props, object) => {
        const {
          data,
          source,
          stats,
        } = props;

        const {
          toggleFlip
        } = data;

        const collider = <ColliderPropsCircle>object.behaviorProps.collider;
        collider.radius = stats.area;
        const objScale = stats.area / 50;
        object.scale.x = objScale;
        object.scale.y = objScale;

        const precision = Math.min(stats.precision, 1);

        object.rawPos.copy(source.rawWorldPos);
        object.dir.copy(source.dir);

        const angleWedge = (100 - 100 * precision) * 2 * toggleFlip * DEG2RAD;
        const halfAngleWedge = angleWedge * 0.5;
        const lengthWedge = stats.duration * stats.projectileSpeed;

        const angleA = Math.atan2(
          source.dir.y,
          source.dir.x
        );
        const angleB = angleA + angleWedge;
        const angleMid = angleA + halfAngleWedge;
        const angleArcStart = angleMid - (toggleFlip * H_PI + halfAngleWedge);
        const angleArcEnd = angleMid + (toggleFlip * H_PI + halfAngleWedge);

        const posSource = source.rawWorldPos.clone();
        posWedgeA.set(
          Math.cos(angleA) * lengthWedge,
          Math.sin(angleA) * lengthWedge,
        );
        posWedgeB.set(
          Math.cos(angleB) * lengthWedge,
          Math.sin(angleB) * lengthWedge,
        );

        const lengthMid = posWedgeA.distanceTo(posWedgeB) / 2;
        let radiusArc =  lengthMid / Math.cos(halfAngleWedge);

        posArcCenter.copy(posWedgeA)
          .normalize()
        ;
        posArcCenter.set(
          -toggleFlip * posArcCenter.y * radiusArc + posWedgeA.x,
          toggleFlip * posArcCenter.x * radiusArc + posWedgeA.y,
        );

        const arc = new ArcCurve(
          posArcCenter.x,
          posArcCenter.y,
          radiusArc,
          angleArcStart,
          angleArcEnd,
          toggleFlip < 0,
        );

        const lengthArc = arc.getLength();
        const scale = lengthWedge / (lengthWedge * 2 + lengthArc);
        radiusArc *= scale;
        posWedgeA.multiplyScalar(scale)
          .add(posSource);
        posWedgeB.multiplyScalar(scale)
          .add(posSource);
        posArcCenter.multiplyScalar(scale)
          .add(posSource);
        arc.aX = posArcCenter.x;
        arc.aY = posArcCenter.y;
        arc.xRadius = radiusArc;
        arc.yRadius = radiusArc;
        arc.updateArcLengths();

        data.path = data.path || new PathSeries();
        data.path.add(new PathLine(posSource, posWedgeA));
        data.path.add(new PathArc(arc));
        data.path.add(new PathLine(posWedgeB, posSource));

        data.interp = 0.0;
        const scaledSum = (lengthWedge + lengthArc) * scale;
        data.interpCutoff = scaledSum / data.path.length;
      },
      onUpdate: (props, object, state) => {
        const {
          data,
          source,
          stats,
        } = props;

        const {
          interpCutoff,
          path,
        } = data;

        const deltaTime = state.deltaTime;
        const interpDelta = (deltaTime * stats.projectileSpeed) / path.length;
        data.interp = data.interp + interpDelta;

        if (stats.piercing > 0) {
          path.getPointAt(data.interp, posA);
          object.dir.copy(posA)
            .sub(object.rawWorldPos)
            .normalize();
          object.rawPos.copy(posA);

          if (data.interp > interpCutoff) {
            stats.piercing = -1;
          }
        }
        else {
          let interpAccel = (data.interp - interpCutoff) / (1 - interpCutoff);
          interpAccel *= interpAccel;

          let maxAngleDelta = deltaTime * PI;
          maxAngleDelta = openLerp(maxAngleDelta, Q_PI, interpAccel);
          posA.copy(source.rawWorldPos)
            .sub(object.rawWorldPos);
          const dist = posA.length();

          rotateToward(object.dir, posA, maxAngleDelta);

          let speed = deltaTime * stats.projectileSpeed;
          speed = openLerp(speed, 1.1 * speed, interpAccel);
          speed = Math.min(dist, speed);

          posA.copy(object.dir)
            .multiplyScalar(speed)
            .add(object.rawWorldPos);
          object.rawPos.copy(posA);

          if (posA.distanceToSquared(source.rawWorldPos) < speed * speed) {
            props.exhaust();
          }
        }
      },
      onExhaust: (props, object, reason) => {
        // Only allow exhaust if We've returned to the source
        return reason === DamageSourceExhaustReason.WeaponLogic;
      }
    }), 
  ],
};

const recyclerAttack_Chakram = new PrefabRecycler(prefabAttack_Chakram);

export const weaponChakram = new Weapon<WeaponProps>({
  name: 'Chakram',
  description: 'Throws chakrams that bounce and return the player',
  levels: [
    {
      power: 2,
      piercing: 2,
      knockback: 10,
      area: 20,
      duration: 2,
      projectileSpeed: 400,
      precision: 0.75,
      attackSpeed: 1.5,
      volleyAmount: 1,
      volleySpeed: 10,
      viciousness: 0.5,
    },
    {
      power: 2,
      volleyAmount: 1,
    },
    {
      projectileSpeed: 40,
      area: 20,
    },
    {
      power: 2,
      volleyAmount: 1,
    },
    {
      projectileSpeed: 40,
      area: 20,
    },
    {
      power: 2,
      volleyAmount: 1,
    },
    {
      projectileSpeed: 40,
      area: 20,
    },
    {
      power: 2,
      volleyAmount: 1,
    },
  ],
  weaponData: { toggleFlip: -1 },
  launchVolleyShot: (object: GameObject, state: GameState, stats: WeaponStats, weaponData: WeaponProps) => {
    const attack = recyclerAttack_Chakram.compose(null, state);
    attack.rawPos.copy(object.rawWorldPos);
    attack.updateMatrixWorld(true);
    const damageSource = <DamageSourceProps<VolleyProps>>attack.behaviorProps.damageSource;
    damageSource.data.toggleFlip = weaponData.toggleFlip *= -1;
    damageSource.source = object;
    damageSource.stats = clone(stats);
    damageSource.reset();
  },
});
