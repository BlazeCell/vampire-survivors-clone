import { Box2, Vector2 } from 'three';

type BVHNode = {
  index: number,
  aabb: Box2,
  children: BVHNode[],
}

const pos2 = new Vector2();

export class BVH2<T = any> extends Array<T> {
  private needsCompute = true;
  private root: BVHNode = null;

  constructor(
    private getItemAABB: (item: T) => Box2,
    ...items: T[]
  ) {
    super(...items);
  }

  push(...items: T[]): number {
    this.needsCompute = true;
    return super.push(...items);
  }

  pop(): T {
    this.needsCompute = true;
    return super.pop();
  }

  splice(start: number, deleteCount?: number, ...items: T[]): T[] {
    this.needsCompute = true;
    return super.splice(start, deleteCount, ...items);
  }

  compute(): void {
    if (!this.needsCompute) {
      return;
    }

    const allAABBs = this.map(this.getItemAABB);
    const allCentroids = allAABBs.map(aabb => aabb.getCenter(new Vector2()));

    const splitNode = (indicesUnsplit: number[]) => {
      const aabb = new Box2();
      aabb.setFromPoints(indicesUnsplit.map(index => allCentroids[index]));
      aabb.getSize(pos2);
      const indicesSplitA: number[] = [];
      const indicesSplitB: number[] = [];
      if (pos2.x > pos2.y) {
        aabb.getCenter(pos2);
        indicesUnsplit.forEach(index => {
          if (allCentroids[index].x <= pos2.x) {
            indicesSplitB.push(index);
          }
          else {
            indicesSplitA.push(index);
          }
        });
      }
      else {
        aabb.getCenter(pos2);
        indicesUnsplit.forEach(index => {
          if (allCentroids[index].y <= pos2.y) {
            indicesSplitB.push(index);
          }
          else {
            indicesSplitA.push(index);
          }
        });
      }
      
      const children: BVHNode[] = [];
      const processSplit = (indicesSplit: number[]) => {
        if (
          indicesSplit.length === 1 ||
          indicesSplit.length === indicesUnsplit.length
        ) {
          indicesSplit.forEach(index => {
            const aabb = allAABBs[index];
            children.push({
              index,
              aabb,
              children: null,
            });
          });
        }
        else
        if (indicesSplit.length > 1) {
          children.push(splitNode(indicesSplit));
        }
      };
      processSplit(indicesSplitA);
      processSplit(indicesSplitB);

      if (children.length === 1) {
        return children[0];
      }

      aabb.set(pos2, pos2);
      children.forEach(node => {
        aabb.expandByPoint(node.aabb.min);
        aabb.expandByPoint(node.aabb.max);
      });

      return <BVHNode>{
        index: -1,
        aabb,
        children,
      };
    };

    const allIndices = allCentroids.map((x, index) => index);
    this.root = splitNode(allIndices);

    this.needsCompute = false;
  }

  getCulledItems(cullBox: Box2) {
    // Will skip if it's flagged to do so
    this.compute();

    const getIntersectedItems = (node: BVHNode) => {
      const results: T[] = [];
      if (cullBox.intersectsBox(node.aabb)) {
        if (node.index > -1) {
          const obj = this[node.index];
          results.push(obj);
        }
        else {
          node.children.forEach(child => {
            results.push(...getIntersectedItems(child));
          });
        }
      }
      
      return results;
    }

    return getIntersectedItems(this.root);
  }
}