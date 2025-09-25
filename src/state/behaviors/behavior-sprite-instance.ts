import { cloneDeep } from 'lodash-es';
import { Behavior } from 'src/common/game/behavior';
import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { spriteMesh } from 'src/common/rendering/passes/light-pass/sprite-mesh';
import { Vec2, Vec4 } from 'src/common/utils/three-utils';
import { Expand } from 'src/common/utils/ts-utils';
import { SpriteFrame } from 'src/data/generated/sprite-atlas';
import {
  Box2,
  Vector2,
  Vector2Like
} from 'three';

export const RenderLayer = {
  Environment           : 0,
  None                  : 1000,
  Enemy                 : 2000,
  PlayerProjectile      : 3000,
  Player                : 4000,
  Collectible           : 5000,
  EnvironmentProjectile : 6000,
  EnemyProjectile       : 7000,
  Debug                 : 8000,
}
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type RenderLayer = typeof RenderLayer[keyof typeof RenderLayer];

type SpriteInstanceOptions = {
  isStatic?: boolean,
  castsShadow?: boolean,
  frame: SpriteFrame,
  posOffset?: Vec2,
  layer?: RenderLayer,
  layerOffset?: number,
  pivot?: Vec2,
  color?: Vec4,
};
type SpriteInstanceSettings = Expand<Required<Omit<SpriteInstanceOptions, 'mesh'>>>;
export type SpriteInstanceProps = Expand<SpriteInstanceSettings & {
  indexSprite: number,
  indexShadow: number,
  bounds: Box2,
  isTransparent: boolean,
  setFrame: (frame: SpriteFrame, pivot?: Vec2) => void,
  setColor: (color: Vec4) => void,
}>;

const tempCenter = new Vector2();
const tempSize = new Vector2();

export class BehaviorSpriteInstance extends Behavior {
  private props: SpriteInstanceSettings;

  constructor(options: Expand<SpriteInstanceOptions>) {
    super();
    this.props = {
      isStatic: true,
      castsShadow: false,
      posOffset: Vec2(0.0, 0.0),
      layer: RenderLayer.None,
      layerOffset: 0,
      pivot: Vec2(0.5, 0.5),
      color: Vec4(1.0, 1.0, 1.0, 1.0),
      ...options,
    };
  }

  compose = (object: GameObject, state: GameState) => {
    let sprite = <SpriteInstanceProps>object.behaviorProps.sprite;
    if (sprite) {
      throw new Error('[BehaviorSpriteInstance.Compose] GameObject already has BehaviorSpriteInstance');
    }
    sprite = object.behaviorProps.sprite = <SpriteInstanceProps>cloneDeep(this.props);

    sprite.indexSprite = -1;
    sprite.indexShadow = -1;
    sprite.bounds = new Box2();
    
    sprite.setFrame = (frame: SpriteFrame, pivot?: Vector2Like) => {
      sprite.frame = frame;
      sprite.pivot = pivot ?? sprite.pivot;
      this.onMatrixWorldUpdated(object);
    };
    sprite.setFrame(sprite.frame);
    sprite.setColor = (color: Vec4) => {
      sprite.color = color;
      sprite.isTransparent = color.w > 0.0 && color.w < 1.0;
    }
    sprite.setColor(sprite.color);
    spriteMesh.registerInstance(object, state);
  };
  reclaim = (object: GameObject, state: GameState) => {
    spriteMesh.unregisterInstance(object, state);
    delete object.behaviorProps.sprite;
  };
  onMatrixWorldUpdated = (object: GameObject) => {
    const sprite = <SpriteInstanceProps>object.behaviorProps.sprite;

    tempSize.set(
      sprite.frame.width * Math.abs(object.scale.x),
      sprite.frame.height * Math.abs(object.scale.y),
    );
    tempCenter.copy(sprite.pivot);
    if (object.flipByDirX && object.dir.x < 0) {
      tempCenter.x = 1 - tempCenter.x;
    }
    tempCenter
      .subScalar(0.5)
      .multiplyScalar(-1)
      .multiply(tempSize)
      .add(object.worldPos)
    ;
    sprite.bounds.setFromCenterAndSize(tempCenter, tempSize);
  };
}