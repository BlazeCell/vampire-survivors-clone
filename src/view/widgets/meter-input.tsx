import { FC, PropsWithChildren, useState } from 'react';
import { PipList } from 'src/view/widgets/pip-list';
import { Selectable } from 'src/view/widgets/selectable';
import { SelectableScope } from 'src/view/widgets/selectable-scope';
import styled from 'styled-components';

const Root = styled(SelectableScope)<{ $contentSize: number, $height: number }>/*scss*/`
& {
  // padding: 16px;
  flex-grow: 1;
  display: flex;
  justify-content: center;
  // background: ${'green'};
  font-size: ${props => props.$contentSize}px;
  line-height: ${props => props.$contentSize}px;
  height: ${props => props.$height}px;
  margin: 6px 0;
}
`;

const Content = styled.div/*scss*/`
& {
  flex-grow: 1;
  padding: 0 6px;
}
`;

const Label = styled.div/*scss*/`
& {
  flex-grow: 1;
  display: flex;
  align-items: center;
}
`;

const Icon = styled.div/*scss*/`
& {
    background: red;
    width: 64px;
    height: 64px;
}
`;

const Name = styled.span/*scss*/`
& {
  overflow: hidden;
  padding: 0 12px;
}
`;

const Button = styled(Selectable).attrs({
  selectionGap: 20,
})/*scss*/`
& {
  width: 48px;
  height: 100%;
  flex-grow: 0;

  &>.content {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 0;
  }
}
`;

type Props = PropsWithChildren<{
  name: string,
  max?: number,
  val?: number,
  target?: number,
  contentSize?: number,
  pipSize?: number,
  onTarget?: (val?: number) => void,
  onSet?: (val: number) => void,
}>;

export const MeterInput: FC<Props> = ({
  name = null,
  children = '[Content]',
  max = 3,
  val = 0,
  target = null,
  contentSize = 48,
  pipSize = 20,
  onTarget,
  onSet = () => {},
}) => {
  const [internalTarget, setInternalTarget] = useState(val);

  if (!onTarget) {
    onTarget = (target) => setInternalTarget(target);
  }

  target = target ?? internalTarget;

  return (
    <Root
      name={name}
      $contentSize={contentSize * 0.7}
      $height={contentSize + pipSize}
    >
      <Button
        // navWithOverlaps
        onSelect={() => onSet(0)}
        onHoverIn={() => onTarget(0)}
        onHoverOut={() => onTarget(null)}
      >&lt;&lt;</Button>
      <Button
        // navWithOverlaps
        onSelect={() => onSet(Math.max(0, val - 1))}
        onHoverIn={() => onTarget(Math.max(0, val - 1))}
        onHoverOut={() => onTarget(null)}
      >&lt;</Button>
      <Content>
        <Label>
          <Icon  
            style={{
              width: contentSize,
              height: contentSize,
            }}
          />
          <Name>{children}</Name>
        </Label>
        <PipList
          row
          max={max}
          val={val}
          target={target}
          pipSize={pipSize}
        />
      </Content>
      <Button
        // navWithOverlaps
        onSelect={() => onSet(Math.min(max, val + 1))}
        onHoverIn={() => onTarget(Math.min(max, val + 1))}
        onHoverOut={() => onTarget(null)}
      >&gt;</Button>
      <Button
        // navWithOverlaps
        onSelect={() => onSet(max)}
        onHoverIn={() => onTarget(max)}
        onHoverOut={() => onTarget(null)}
      >&gt;&gt;</Button>
    </Root>
  );
}