import classNames from 'classnames';
import { FC, PropsWithChildren } from 'react';
import { Selectable } from 'src/view/widgets/selectable';
import styled from 'styled-components';

const Root = styled(Selectable).attrs({
  selectionGap: 20,
})/*scss*/`
& {
  flex-grow: 1;

  &>.content {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 12px;
    padding: 0;
  }
}
`;

const Label = styled.div/*scss*/`
& {
  font-size: 32px;
  line-height: 32px;
  flex-grow: 1;
}
`;

const Box = styled.div/*scss*/`
& {
  width: 32px;
  height: 32px;
  flex-grow: 0;
  flex-shrink: 0;

  border: 4px solid white;

  &.toggled {
    background: white;
  }
}
`;

type Props = PropsWithChildren & Partial<{
  toggled: boolean,
  onSelect: (toggled: boolean) => void,
}>;

export const ToggleCheck: FC<Props> = ({
  toggled = false,
  onSelect = null,
  children,
}) => {
  return (
    <Root
      navWithOverlaps
      onSelect={onSelect ? () => onSelect(toggled) : null}
    >
      <Label>{children}</Label>
      <Box
        className={classNames({
          toggled,
        })}
      />
    </Root>
  );
}