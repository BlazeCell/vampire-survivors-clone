import { ArcCurve, MathUtils, Vector2 } from 'three';

export interface PathSegment {
  get length(): number;
  getLengthAt(interp: number): number,
  getPointAt(interp: number, target?: Vector2): Vector2,
  getRenderPoints(): Vector2[],
}

type InterpRange = {
  nextInterp: number,
  prevInterpTotal: number,
}

export class PathLine implements PathSegment {
  private _start: Vector2;
  private _end: Vector2;
  constructor(start = new Vector2(), end = new Vector2()) {
    this._start = start;
    this._end = end;
  }

  get length(): number {
    return this._start.distanceTo(this._end);
  }
  getLengthAt(interp: number): number {
    return this.length * interp;
  }
  getPointAt(interp: number, target?: Vector2): Vector2 {
    target = target || new Vector2();
    return target.copy(this._end)
      .sub(this._start)
      .multiplyScalar(interp)
      .add(this._start)
    ;
  }
  getRenderPoints(): Vector2[] {
    return [
      this._start,
      this._end,
    ];
  }
}

export class PathArc implements PathSegment {
  private _arc: ArcCurve;
  constructor(arc: ArcCurve) {
    this._arc = arc;
  }

  get length(): number {
    return this._arc.getLength();
  }
  getLengthAt(interp: number): number {
    return this.length * interp;
  }
  getPointAt(interp: number, target?: Vector2): Vector2 {
    target = target || new Vector2();
    return this._arc.getPoint(interp, target);
  }
  getRenderPoints(): Vector2[] {
    return this._arc.getSpacedPoints(32);
  }
}

export class PathSeries implements PathSegment {
  private _segments: PathSegment[];
  private _length: number;
  private _renderPoints: Vector2[];
  private _interpRanges: InterpRange[]

  constructor(...segments: PathSegment[]) {
    this._segments = segments || [];

    this.resetCache();
  }

  public get segmentCount() {
    return this._segments.length;
  }

  public resetCache(): void {
    this._length = -1;
    this._renderPoints = null;
    this._interpRanges = null;
  }

  public add(segment: PathSegment) {
    this._segments.push(segment);
    this.resetCache();
  }

  public remove(segment: PathSegment) {
    const index = this._segments.findIndex(x => x === segment)
    if (index < 0) {
      throw new Error(`Segment not present in path series`);
    }
    this._segments.splice(index, 1);
    this.resetCache();
  }

  public clear() {
    this._segments.splice(0, this._segments.length);
    this.resetCache();
  }

  public get length() {
    if (this._length < 0) {
      this._length = this._segments.reduce((sum, x) => sum + x.length, 0);
    }
    return this._length;
  }

  private _calcInterpRanges(): void {
    if (!this._interpRanges) {
      this._interpRanges = this._segments.reduce((interpRanges: InterpRange[], x, index) => {
        const prev = !!index && interpRanges[index - 1];

        const nextInterp = x.length / this.length;
        const prevInterpTotal = prev ? prev.prevInterpTotal + prev.nextInterp : 0;

        interpRanges.push({
          nextInterp,
          prevInterpTotal,
        });
        return interpRanges;
      }, []);
    }
  }

  public getLengthAt(interp: number): number {
    this._calcInterpRanges();

    interp = MathUtils.clamp(interp, 0, 1);
    let index = this._interpRanges.findIndex(x => x.prevInterpTotal >= interp);
    if (index < 0) {
      index = this._interpRanges.length - 1;
    }
    const {
      nextInterp,
      prevInterpTotal,
    } = this._interpRanges[index];
    const subInterp = (interp - prevInterpTotal) / nextInterp;
    return this._segments[index].getLengthAt(subInterp);
  }

  public getPointAt(interp: number, target?: Vector2): Vector2 {
    this._calcInterpRanges();

    interp = MathUtils.clamp(interp, 0, 1);
    let index = this._interpRanges.findIndex(x => x.prevInterpTotal + x.nextInterp > interp);
    if (index < 0) {
      index = this._interpRanges.length - 1;
    }
    const {
      nextInterp,
      prevInterpTotal,
    } = this._interpRanges[index];
    const subInterp = (interp - prevInterpTotal) / nextInterp;
    target = target || new Vector2();
    return this._segments[index].getPointAt(subInterp, target);
  }

  private _calcRenderPoionts(): void {
    if (!this._renderPoints) {
      this._renderPoints = this._segments.reduce((points: Vector2[], x) => {
        points.push(...x.getRenderPoints());
        return points;
      }, []);
    }
  }

  getRenderPoints(): Vector2[] {
    this._calcRenderPoionts();
    return this._renderPoints;
  }
}