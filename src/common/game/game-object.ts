import { DistinctRecycler, Recyclable } from 'src/common/data-structures/recycler';
import { GameState } from 'src/common/game/game-state';
import { Vec2 } from 'src/common/utils/three-utils';
import { Dict } from 'src/common/utils/ts-utils';
import { Matrix4, Object3D, Vector2, Vector3 } from 'three';
import { Behavior } from './behavior';

export type PrefabNode = {
  name?: string,
  pos?: Vec2,
  dir?: Vec2,
  flipByDirX?: boolean,
  angleInterp?: number,
  scale?: Vec2,
  behaviors?: Behavior[],
  children?: PrefabNode[],
}

const pos3 = new Vector3();
export class GameObject extends Object3D implements Recyclable<Object3D> {
  constructor(
    public behaviors: Behavior[] = [],
  ) {
    super();
  }
  private behaviorsWithUpdates: Behavior[] = [];
  public rawPos: Vector2 = new Vector2();
  public rawMatrix: Matrix4 = new Matrix4();
  public rawMatrixWorld: Matrix4 = new Matrix4();
  public rawWorldPos: Vector2 = new Vector2();
  public worldPos: Vector2 = new Vector2();
  public dir: Vector2 = new Vector2();
  public flipByDirX: boolean = false;
  public angleInterp: number = 0;
  public behaviorProps: Dict<any> = {};

  update: (state: GameState) => void = null; 

  compose(parent: Object3D, state: GameState, prefab: PrefabNode = {}) {
    this.name = prefab.name;

    // Reset fields
    this.rawPos.set(
      prefab.pos?.x ?? 0,
      prefab.pos?.y ?? 0
    );
    this.position.set(
      Math.round(this.rawPos.x),
      Math.round(this.rawPos.y),
      0
    );
    this.worldPos.set(0, 0);
    this.angleInterp = prefab.angleInterp ?? 0;
    this.dir.set(
      prefab.dir?.x ?? 1,
      prefab.dir?.y ?? 0
    );
    this.flipByDirX = prefab.flipByDirX ?? false;
    this.scale.set(
      prefab.scale?.x ?? 1,
      prefab.scale?.y ?? 1,
      1
    );

    this.matrixAutoUpdate = true;
    this.matrixWorldAutoUpdate = true;
    this.visible = false;

    // NOTE: By default `updateMatrixWorld` also calls `updateMatrix`
    this.updateMatrixWorld();

    prefab.behaviors && this.behaviors.push(...prefab.behaviors);
    this.behaviors.sort((a, b) => a.priority - b.priority);
    for (let index = 0; index < this.behaviors.length; ++index) {
      let behavior = this.behaviors[index];
      behavior.compose(this, state);
    }
    for (let index = 0; index < this.behaviors.length; ++index) {
      let behavior = this.behaviors[index];
      behavior.afterOverride?.(this, state);
    }

    // Only implement the `update` function if we have behaviors that need updates
    this.behaviorsWithUpdates = this.behaviors.filter(x => !!x.update);
    if (this.behaviorsWithUpdates.length) {
      this.update = (state: GameState) => {
        for (let index = 0; index < this.behaviorsWithUpdates.length; ++index) {
          const behavior = this.behaviorsWithUpdates[index];
          behavior.update(this, state);
        }
      }
    }

    parent?.add(this);

    if (prefab.children) {
      for (let index = 0; index < prefab.children.length; ++index) {
        const prefabChild = prefab.children[index];
        recyclerGameObjects.compose(this, state, prefabChild);
      }
    }

    return this;
  }
  reclaim(state: GameState) {
    for (let index = 0; index < this.behaviors.length; ++index) {
      let behavior = this.behaviors[index];
      behavior.reclaim(this, state);
    }
    this.behaviors.splice(0, this.behaviors.length);

    this.parent?.remove(this);

    this.behaviorsWithUpdates.splice(0, this.behaviorsWithUpdates.length);
    this.update = null;
  }
  pendReclaimSelf() {
    recyclerGameObjects.pendReclaim(this);
  }
  unpendReclaimSelf() {
    recyclerGameObjects.unpendReclaim(this);
  }

  //
  // NOTE: Complete override of matrix update functions so we can properly sequence the 'raw' matrix updates.
  //   '>>>' and '<<<' indicate the beginning and end, respectively, of a change to the source code.
  //
  updateMatrix() {
    // >>>
    // Force the rendered position to be pixel aligned
    this.position.x = Math.round(this.rawPos.x);
    this.position.y = Math.round(this.rawPos.y);

    pos3.set(
      this.rawPos.x,
      this.rawPos.y,
      0
    );
		this.rawMatrix.compose(pos3, this.quaternion, this.scale);
    // <<<
		this.matrix.compose(this.position, this.quaternion, this.scale);
		this.matrixWorldNeedsUpdate = true;
	}

	updateMatrixWorld(force = false) {
		if (this.matrixAutoUpdate)
      this.updateMatrix();

		if (this.matrixWorldNeedsUpdate || force) {
			if (this.matrixWorldAutoUpdate === true) {
				if (this.parent === null) {
          // >>>
          this.rawMatrixWorld.copy(this.rawMatrix);
          // <<<
					this.matrixWorld.copy(this.matrix);
				}
        else {
          // >>>
          const parentRawMatrixWorld = (<GameObject>this.parent).rawMatrixWorld ?? this.parent.matrixWorld;
					this.rawMatrixWorld.multiplyMatrices(parentRawMatrixWorld, this.rawMatrix);
          // <<<
					this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix);
				}
        // >>>
        this.rawWorldPos.x = this.rawMatrixWorld.elements[12];
        this.rawWorldPos.y = this.rawMatrixWorld.elements[13];
        this.worldPos.x = this.matrixWorld.elements[12];
        this.worldPos.y = this.matrixWorld.elements[13];
        // Notify behaviors that the matrix has updated
        for (let index = 0; index < this.behaviors.length; ++index) {
          this.behaviors[index].onMatrixWorldUpdated?.(this);
        }
        // <<<
			}

			this.matrixWorldNeedsUpdate = false;
			force = true;
		}

		// Make sure descendants are updated if required
		const children = this.children;
		for (let index = 0; index < children.length; ++index) {
			const child = children[index];
			child.updateMatrixWorld(force);
		}
	}

	updateWorldMatrix(updateParents, updateChildren) {
		const parent = this.parent;
		if (updateParents === true && parent !== null) {
			parent.updateWorldMatrix(true, false);
		}

		if (this.matrixAutoUpdate)
      this.updateMatrix();

		if (this.matrixWorldAutoUpdate === true) {
			if (this.parent === null) {
        // >>>
				this.rawMatrixWorld.copy(this.rawMatrix);
        // <<<
				this.matrixWorld.copy(this.matrix);
			}
      else {
        // >>>
        const parentRawMatrixWorld = (<GameObject>this.parent).rawMatrixWorld ?? this.parent.matrixWorld;
        this.rawMatrixWorld.multiplyMatrices(parentRawMatrixWorld, this.rawMatrix);
        // <<<
				this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix);
			}
      // >>>
      this.rawWorldPos.x = this.rawMatrixWorld.elements[12];
      this.rawWorldPos.y = this.rawMatrixWorld.elements[13];
      this.worldPos.x = this.matrixWorld.elements[12];
      this.worldPos.y = this.matrixWorld.elements[13];
      // Notify behaviors that the matrix has updated
      for (let index = 0; index < this.behaviors.length; ++index) {
        this.behaviors[index].onMatrixWorldUpdated?.(this);
      }
      // <<<
		}

		// Make sure descendants are updated
		if (updateChildren === true) {
			const children = this.children;
			for (let index = 0; index < children.length; ++index) {
				const child = children[index];
				child.updateWorldMatrix(false, true);
			}
		}
	}
}

export const recyclerGameObjects = new DistinctRecycler(GameObject);
