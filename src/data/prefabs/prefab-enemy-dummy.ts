import { CollisionLayer } from 'src/common/constants';
import { BehaviorColliderAABB } from 'src/common/game/collision';
import { GameObject, PrefabNode } from 'src/common/game/game-object';
import { Vec2 } from 'src/common/utils/three-utils';
import { CharacterStats } from 'src/data/game-data/character-data/character-data';
import { spriteAtlas } from 'src/data/generated/sprite-atlas';
import { weaponBoltBarrage } from 'src/data/weapons/weapon-bolt-barrage';
import { BehaviorCharacter } from 'src/state/behaviors/behavior-character';
import { BehaviorLoadout } from 'src/state/behaviors/behavior-loadout';
import { BehaviorMoveTowardPlayer } from 'src/state/behaviors/behavior-move-toward-player';
import { BehaviorSpriteInstance, RenderLayer } from 'src/state/behaviors/behavior-sprite-instance';
import { Vector2, Vector4 } from 'three';

export const prefabEnemy_Dummy: PrefabNode = {
  name: 'Enemy Dummy',
  flipByDirX: true,
  behaviors: [
    new BehaviorSpriteInstance({
      isStatic: false,
      castsShadow: true,
      posOffset: Vec2(-4, 0),
      pivot: Vec2(0.5, 0.0),
      frame: spriteAtlas.frames.general_spriteGigaGuy_1,
      color: new Vector4(1, 1, 0.4, 1),
      layer: RenderLayer.Enemy,
    }),
    new BehaviorColliderAABB({
      center: new Vector2(0, 21),
      size: new Vector2(16, 42),
      layer: CollisionLayer.Enemy,
      isStatic: false,
      isKinematic: false,
    }),
    new BehaviorCharacter({
      healthMax: 1000,
      healthRegen: 1000,
      moveSpeed: 0,
    }),
    new BehaviorLoadout({
      weapons: [
        weaponBoltBarrage,
      ],
      trinkets: [],
      startingWeapons: [
        weaponBoltBarrage,
      ],
    }),
    new BehaviorMoveTowardPlayer({
      getSpeed: (object: GameObject) => (<CharacterStats>object.behaviorProps.character).moveSpeed,
    }),
  ],
};
