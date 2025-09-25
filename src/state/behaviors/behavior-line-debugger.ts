import { Behavior, BehaviorPriority } from 'src/common/game/behavior';
import { GameObject } from 'src/common/game/game-object';
import { GameState } from 'src/common/game/game-state';
import { Expand } from 'src/common/utils/ts-utils';
import { RenderLayer } from 'src/state/behaviors/behavior-sprite-instance';
import { BufferGeometry, ColorRepresentation, Line, LineBasicMaterial, Vector2, Vector2Like } from 'three';

export type LineSeries = {
  points: Vector2Like[],
  color: ColorRepresentation,
}

type LineDebuggerOptions = {
  getLines: (object: GameObject, state: GameState) => LineSeries[],
};
type LineDebuggerSettings = Expand<Required<LineDebuggerOptions>>;
type LineDebuggerProps = {
  lines: Line[];
}

export class BehaviorLineDebugger extends Behavior {
  priority = BehaviorPriority.Low;
  private props: LineDebuggerSettings;

  constructor(options: Expand<LineDebuggerOptions>) {
    super();
    let {
      getLines,
    } = options;
    this.props = {
      getLines,
    };
  }

  compose = (object: GameObject, state: GameState) => {
    const {
      getLines,
    } = this.props;

    this.reclaim(object, state);
    const lineDebugger = object.behaviorProps.lineDebugger = <LineDebuggerProps>{ lines: [] };

    const seriesList = getLines(object, state);
    seriesList.forEach(series => {
      const matLine = new LineBasicMaterial({ color: series.color });
      const geomLine = new BufferGeometry().setFromPoints(<Vector2[]>series.points);
      geomLine.translate(0, 0, RenderLayer.Debug);
      const line = new Line(geomLine, matLine);
      state.debugScene.add(line);
      
      lineDebugger.lines.push(line);
    });
  };
  reclaim = (object: GameObject, state: GameState) => {
    const lineDebugger = <LineDebuggerProps>object.behaviorProps.lineDebugger;
    if (lineDebugger) {
      for (let index = 0; index < lineDebugger.lines.length; ++index) {
        state.debugScene.remove(lineDebugger.lines[index]);
      }
      delete object.behaviorProps.lineDebugger;
    }
  };
  update = (object: GameObject, state: GameState) => {
    this.compose(object, state);
  };
}