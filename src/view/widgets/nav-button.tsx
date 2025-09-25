import { FC } from 'react';
import { Selectable } from 'src/view/widgets/selectable';
import styled from 'styled-components';

const Root = styled(Selectable).attrs({
  selectionGap: 10,
})/*scss*/`
& {
  flex-shrink: 0;
  flex-grow: 0;

  &>.content {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 0;
  }
}
`;

const Icon = styled.div/*scss*/`
& {
  font-size: 64px;
  line-height: 64px;
  font-weight: 600;
  margin-top: -14px;
}
`;

const Label = styled.div/*scss*/`
& {
  font-size: 24px;
  line-height: 24px;
}
`;

type Props = Partial<{
  label: string,
  back: boolean,
  fore: boolean,
}>;

export const NavButton: FC<Props> = ({
  label = '[Nav Label]',
  back,
  fore,
}) => {
  if (!back && !fore) {
    back = true;
  }
  return (
    <Root>
      {
        back &&
        <Icon>&lt;</Icon>
      }
      {
        fore &&
        <Icon>&gt;</Icon>
      }
      <Label>{label}</Label>
    </Root>
  );
}