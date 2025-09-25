import { Recyclable, Recycler } from 'src/common/data-structures/recycler';
import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';

export const BehaviorPriority = {
  High     : -1,
  Standard :  0,
  Low      :  1,
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type BehaviorPriority = typeof BehaviorPriority[keyof typeof BehaviorPriority];

export abstract class Behavior implements Omit<Recyclable<void>, 'compose' | 'reclaim' | 'update'> {
  priority: BehaviorPriority = BehaviorPriority.Standard;
  compose: (object: GameObject, state: GameState) => void;
  afterOverride?: (object: GameObject, state: GameState) => void;
  reclaim: (object: GameObject, state: GameState) => void;
  update?: (object: GameObject, state: GameState) => void;
  onMatrixWorldUpdated?: (object: GameObject) => void;
};

export type BehaviorRecycler<U extends Behavior = any> = Recycler<U>;
