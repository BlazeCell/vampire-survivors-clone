import { cloneDeep } from 'lodash-es';
import { Behavior } from 'src/common/game/behavior';
import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { lightMesh } from 'src/common/rendering/passes/light-pass/light-mesh';
import { Vec3 } from 'src/common/utils/three-utils';
import { Expand } from 'src/common/utils/ts-utils';
import { Vector2Like, Vector3Like } from 'three';

const colorWhite = Vec3(1, 1, 1);

type DirLightOptions = Expand<{
  color?: Vector3Like,
  intensity?: number,
}>;
type DirLightSettings = Expand<Required<DirLightOptions>>;
export type DirLightProps = Expand<DirLightSettings & {
  index: number,
}>;

export class BehaviorDirLight extends Behavior {
  private props: DirLightSettings;
  constructor(
    options: DirLightOptions,
  ) {
    super();
    this.props = {
      color: colorWhite,
      intensity: 1,
      ...options,
    };
  }

  compose = (object: GameObject, state: GameState) => {
    let light = <DirLightProps>object.behaviorProps.dirLight;
    if (light) {
      throw new Error('[BehaviorDirLight.Compose] GameObject already has BehaviorDirLight');
    }
    light = object.behaviorProps.dirLight = <DirLightProps>cloneDeep(this.props);
    light.index = -1;
    lightMesh.registerDirLight(object, state);
  }
  reclaim = (object: GameObject, state: GameState) => {
    lightMesh.unregisterDirLight(object, state);
    delete object.behaviorProps.dirLight;
  }
}
