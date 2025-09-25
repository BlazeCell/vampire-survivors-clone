import { cloneDeep } from 'lodash-es';
import { Behavior } from 'src/common/game/behavior';
import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { lightMesh } from 'src/common/rendering/passes/light-pass/light-mesh';
import { Vec3 } from 'src/common/utils/three-utils';
import { Expand } from 'src/common/utils/ts-utils';
import { Vector3Like } from 'three';

const colorWhite = Vec3(1, 1, 1);

type PointLightOptions = Expand<{
  range: number,
  color?: Vector3Like,
  intensity?: number,
}>;
type PointLightSettings = Expand<Required<PointLightOptions>>;
export type PointLightProps = Expand<PointLightSettings & {
  index: number,
}>;

export class BehaviorPointLight extends Behavior {
  private props: PointLightSettings;
  constructor(
    options: PointLightOptions,
  ) {
    super();
    this.props = {
      color: colorWhite,
      intensity: 1,
      ...options,
    };
  }

  compose = (object: GameObject, state: GameState) => {
    let light = <PointLightProps>object.behaviorProps.pointLight;
    if (light) {
      throw new Error('[BehaviorPointLight.Compose] GameObject already has BehaviorPointLight');
    }
    light = object.behaviorProps.pointLight = <PointLightProps>cloneDeep(this.props);
    light.index = -1;
    lightMesh.registerPointLight(object, state);
  }
  reclaim = (object: GameObject, state: GameState) => {
    lightMesh.unregisterPointLight(object, state);
    delete object.behaviorProps.pointLight;
  }
}
