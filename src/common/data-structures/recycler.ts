import { swapRemove } from 'src/common/utils/array-utils';
import { Expand } from '../utils/ts-utils';

export type Recyclable<T = any> = {
  compose: (...args: any[]) => T,
  reclaim: (...args: any[]) => void,
  update?: (...args: any[]) => void,
}

//@ts-ignore
export interface Recycler<T extends Recyclable, CT extends any[] = Parameters<T['compose']>> extends Recyclable {
  compose: (...args: CT) => T,
  reclaim: (instance: T, ...args: Parameters<T['reclaim']>) => void,
  update?: (...args: Parameters<T['update']>) => void,
}


type RecyclerOptions = Expand<{
  instanceArgs?: any[],
  compositionArgs?: any[],
}>;
export type RecyclerProps = Expand<Required<RecyclerOptions>>;
export class DistinctRecycler<T extends Recyclable<T>> implements Recycler<T> {
  private props: RecyclerProps;
  constructor(
    private readonly instantiate: { new (...args: any[]): T },
    options?: RecyclerOptions,
  ) {
    this.props = {
      instanceArgs: [],
      compositionArgs: [],
      ...options,
    };
  }

  public activeInstances: T[] = [];
  public inactiveInstances: T[] = [];
  public pendingInstances: T[] = [];
  public updateInstances: T[] = [];

  compose = (...args: Parameters<T['compose']>) => {
    let instance = this.inactiveInstances.pop();
    if (!instance) {
      instance = new this.instantiate(...this.props.instanceArgs);
    }
    this.activeInstances.push(instance);

    instance.compose(
      ...this.props.compositionArgs,
      ...args,
    );

    if (instance.update) {
      this.updateInstances.push(instance);
    }

    return instance;
  }

  reclaim = (instance: T, ...args: Parameters<T['reclaim']>) => {
    if (swapRemove(this.activeInstances, instance)) {
      swapRemove(this.updateInstances, instance);
      this.inactiveInstances.push(instance);
      instance.reclaim(...args);
    }
  };

  update = (...args: Parameters<T['update']>) => {
    for (let index = 0; index < this.updateInstances.length; ++index) {
      this.updateInstances[index].update(...args);
    }
  };

  pendReclaim = (instance: T) => {
    this.pendingInstances.push(instance);
  };
  
  unpendReclaim = (instance: T) => {
    swapRemove(this.pendingInstances, instance);
  };

  reclaimAllPending = (...args: Parameters<T['reclaim']>) => {
    while (this.pendingInstances.length) {
      this.reclaim(this.pendingInstances.pop(), ...args);
    }
  };

  reclaimAll = (...args: Parameters<T['reclaim']>) => {
    while (this.activeInstances.length) {
      this.reclaim(this.activeInstances[this.activeInstances.length - 1], ...args);
    }
  }
}

// export class SharedRecycler<T extends Recyclable<T>> implements Recycler<T> {
//   private props: RecyclerProps;
//   constructor(
//     private readonly instantiate: { new (...args: any[]): T },
//     options?: RecyclerOptions,
//   ) {
//     this.props = {
//       instanceArgs: [],
//       compositionArgs: [],
//       ...options,
//     };
//   }

//   private instance: T;

//   compose(...args: any[]): T {
//     if (!this.instance) {
//       this.instance = new this.instantiate(...this.props.instanceArgs);
//     }
//     this.instance.compose(
//       ...this.props.compositionArgs,
//       ...args,
//     );

//     return this.instance;
//   }

//   reclaim = (instance: T, ...args: any[]) => {
//     // Do nothing...
//   };

//   update = (...args: any[]) => {
//     this.instance.update();
//   };
// }
