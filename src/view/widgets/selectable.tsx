import classNames from 'classnames';
import { Component, PropsWithChildren, ReactElement, createRef } from 'react';
import { addStopProp, removeStopProp } from 'src/common/utils/react-stop-prop-hook';
import { Expand } from 'src/common/utils/ts-utils';
import { ServiceMenu } from 'src/state/services/service-menu';
import { SelectionIndicator } from 'src/view/widgets/selection-indicator';
import styled from 'styled-components/macro';
import { Vector2 } from 'three';
import Container from 'typedi';
import { SelectableScope } from './selectable-scope';
import { Vec2 } from 'src/common/utils/three-utils';

let prevMousePos: Vec2 = { x: 0, y: 0 };

const Content = styled.div<{
  $selectionGap: number
}>/*scss*/`
& {
  width: 100%;
  height: 100%;
  padding: 0;
}
`;

const Root = styled.div<{
  $padding: number,
}>/*scss*/`

& {
  display: block;
  position: relative;
  padding: ${p =>  p.$padding}px;
  cursor: pointer;
  pointer-events: auto;

  &.select {
    z-index: 1;
  }
  &.hover {
    z-index: 2;
  }

  // // Needed for selectable debugging
  // overflow: visible;
}
`;

const ConfirmLabelContainer = styled.div/*scss*/`
& {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -10px;
}
`;

const ConfirmLabel = styled.div/*scss*/`
& {
  display: flex;
  justify-content: center;
  align-items: center;

  margin-top: -15px;
  margin-left: auto;
  margin-right: auto;

  // font-size: 40px;
  // line-height: 40px;
  font-weight: bold;

  color: white;
}
`;

const DebugBox = styled.div<{ $x: number, $y: number }>/*scss*/`
& {
  z-index: 100000;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: ${props => props.$x > -1 ? props.$x < 1 ? 'center' : 'end' : 'start'};
  align-items:  ${props => props.$y > -1 ? props.$y < 1 ? 'center' : 'end' : 'start'};

  & > * {
    min-width: 30px;
    height: 24px;
    padding: 2px;
    font-size: 20px;
    line-height: 20px;
    font-weight: bold;
    color: black;
    background: white;
  } 
}
`;

type Props = Expand<PropsWithChildren<Partial<{
  className: string,
  name: string,
  selectionGap: number,
  isSelected: boolean,
  disabled: boolean,
  navWithOverlaps: boolean,
  confirm: boolean | string | ReactElement,
  onHoverIn: () => void,
  onHoverOut: () => void,
  onSelect: () => void,
  onPendingSelect: () => void,
}>>>;

const _menu = Container.get(ServiceMenu);
export class Selectable extends Component<Props> {
  refElem = createRef<HTMLDivElement>();

  scope: SelectableScope = null;
  menuScope: SelectableScope = null;

  debugDir = new Vector2(50, 100);

  state = {
    isHovered: false,
    debugVal: null,
  }
  
  get navWithOverlaps() { return !!this.props.navWithOverlaps; };

  get isSelected() { return this.props.isSelected; }
  select = () => {
    const {
      confirm,
      onSelect,
      onPendingSelect,
    } = this.props;
    if (confirm) {
      if (_menu.pendingSelection === this) {
        _menu.pendingSelection = null;
        onSelect?.();
      }
      else {
        _menu.pendingSelection = this;
        onPendingSelect?.();
      }
    }
    else {
      _menu.pendingSelection = null;
      onSelect?.();
    }
    this.resetTransition();
  };

  get isHovered() { return this.state.isHovered; }
  set isHovered(isHovered: boolean) {
    this.setState({ isHovered });
    if (isHovered !== this.state.isHovered) {
      if (isHovered) {
        this.props.onHoverIn?.();
        this.resetTransition();
      }
      else {
        this.props.onHoverOut?.();
      }
    }
  }

  get elem() { return this.refElem?.current; }

  setDebug = (val: any, dir: Vector2) => {
    this.debugDir.copy(dir);
    this.setState({ debugVal: val });
  }

  componentDidMount = () => {
    _menu.registerSelectable(this);
    addStopProp(
      this.refElem.current,
      'transitioncancel',
      'transitionend',
      'transitionrun',
      'transitionstart',
    );
  }

  componentDidUpdate(prevProps: Props): void {
    if (
      !prevProps.isSelected &&
      this.props.isSelected
    ) {
      this.resetTransition();
    }
  }

  componentWillUnmount = () => {
    _menu.unregisterSelectable(this);
    removeStopProp(
      this.refElem.current,
      'transitioncancel',
      'transitionend',
      'transitionrun',
      'transitionstart',
    );
  }

  resetTransition = () => {
    requestAnimationFrame(() => {
      this.refElem?.current?.classList.add('reset-transition');
  
      setTimeout(() => {
        this.refElem?.current?.classList.remove('reset-transition');
      }, 10);
    })
  }

  render = () => {
    const {
      className,
      name,
      selectionGap = 10,
      isSelected,
      disabled = false,
      confirm = false,
      children,
    } = this.props;

    const {
      debugVal,
      isHovered,
    } = this.state;

    const isConfirmPending = _menu.pendingSelection === this;
    const confirmLabel = confirm === true ? "Confirm?" : confirm;

    return (
      <Root
        ref={this.refElem}
        className={classNames(className, {
          disabled,
          select: isSelected,
          hover: isHovered,
        })}
        $padding={selectionGap}
        onClick={() => _menu.selectSelectable(this)}
        onMouseMove={event => {
          const mousePos: Vec2 = {
            x: event.screenX,
            y: event.screenY,
          };
          // Only register a mouse move if the mouse has actually moved
          if (
            mousePos.x !== prevMousePos.x ||
            mousePos.y !== prevMousePos.y
          ) {
            prevMousePos = mousePos;
            _menu.hoverSelectable(this);
          }
        }}
      >
        <SelectionIndicator
          name={name}
          selectionGap={selectionGap}
          isHovered={isHovered}
          isSelected={isSelected}
          disabled={disabled}
        />

        <Content
          className={'content'}
          $selectionGap={selectionGap}
        >{children}</Content>

        {
          !!confirm &&
          <ConfirmLabelContainer>
            <ConfirmLabel
              className={classNames(
                'confirm-label',
                'transition-scale-in',
                {
                  'scale-in-active': isConfirmPending,
                }
              )}
            >{confirmLabel}</ConfirmLabel>
          </ConfirmLabelContainer>
        }
        
        {
          debugVal !== null &&
          <DebugBox
            $x={this.debugDir.x}
            $y={this.debugDir.y}
          >
            <span>{debugVal}</span>
          </DebugBox>
        }
      </Root>
    );
  }
}
