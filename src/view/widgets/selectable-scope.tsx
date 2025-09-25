import { Component, PropsWithChildren, createRef } from 'react';
import { Expand } from 'src/common/utils/ts-utils';
import { ServiceMenu } from 'src/state/services/service-menu';
import styled from 'styled-components/macro';
import Container from 'typedi';
import { Selectable } from './selectable';

const Root = styled.div<{
  $wrapX: boolean,
  $wrapY: boolean
}>/*scss*/`
& {
  flex-grow: 2;
  overflow-x: ${props => props.$wrapX ? 'auto' : 'hidden'};
  overflow-y: ${props => props.$wrapY ? 'auto' : 'hidden'};
  scroll-behavior: smooth;
}
`;

type Props = Expand<PropsWithChildren<{
  className?: string,
  name: string,
  isMenu?: boolean,
  wrapX?: boolean,
  wrapY?: boolean,
}>>;

const _menu = Container.get(ServiceMenu);
export class SelectableScope extends Component<Props> {
  refElem = createRef<HTMLDivElement>();

  selectables: Selectable[] = [];
  
  get name() { return this.props.name; };
  get isMenu() { return !!this.props.isMenu; };
  get wrapX() { return !!this.props.wrapX; };
  get wrapY() { return !!this.props.wrapY; };

  get elem() { return this.refElem?.current; }

  componentDidMount = () => {
    _menu.registerScope(this);
  }

  componentWillUnmount = () => {
    _menu.unregisterScope(this);
  }

  render = () => {
    const {
      className,
      children,
      wrapX,
      wrapY,
    } = this.props;

    return (
      <Root
        ref={this.refElem}
        $wrapX={wrapX}
        $wrapY={wrapY}
        className={className}
      >{children}</Root>
    );
  }
}
