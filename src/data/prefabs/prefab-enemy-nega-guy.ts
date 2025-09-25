import { CollisionLayer } from 'src/common/constants';
import { GameObject, PrefabNode } from 'src/common/game/game-object';
import { deepMerge } from 'src/common/utils/utils';
import { CharacterStats } from 'src/data/game-data/character-data/character-data';
import { BehaviorCharacter } from 'src/state/behaviors/behavior-character';
import { BehaviorMoveTowardPlayer } from 'src/state/behaviors/behavior-move-toward-player';
import { BehaviorOverrideProps } from 'src/state/behaviors/behavior-override-props';
import { RenderLayer } from 'src/state/behaviors/behavior-sprite-instance';
import { Vector4 } from 'three';
import { prefabCharacter_GigaGuy } from './prefab-character-giga-guy';

export const prefabEnemy_NegaGuy: PrefabNode = deepMerge(
  prefabCharacter_GigaGuy,
  {
    name: 'Enemy NegaGuy', 
    behaviors: [
      new BehaviorCharacter({
        moveSpeed: 70,
      }),
      new BehaviorOverrideProps({
        sprite: {
          color: new Vector4(1, 0.4, 0.4, 1),
          layer: RenderLayer.Enemy,
        },
        collider: {
          layer: CollisionLayer.Enemy,
        },
      }),
      new BehaviorMoveTowardPlayer({
        getSpeed: (object: GameObject) => (<CharacterStats>object.behaviorProps.character).moveSpeed,
      }),
    ],
  }
);