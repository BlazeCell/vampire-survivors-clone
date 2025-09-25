import { FC, PropsWithChildren } from 'react';
import { MenuType } from 'src/data/game-data/menu-data';
import { Flex } from 'src/view/widgets/layout';
import { Selectable } from 'src/view/widgets/selectable';
import { SelectableScope } from 'src/view/widgets/selectable-scope';
import styled from 'styled-components/macro';

export const MenuRoot = styled(Flex).attrs({
  col: true,
})<{
}>/*scss*/`
& {
  width: 100%;
  height: 100%;
}
`;

export const MenuTitle = styled.div/*scss*/`
& {
  font-size: 60px;
  line-height: 60px;
  text-align: center;
  font-weight: 600;
  padding: 30px 0;
  text-transform: uppercase;
}
`;

export const MenuScope: FC<PropsWithChildren & {
  name: MenuType,
  wrapX?: boolean,
  wrapY?: boolean,
  gap?: number,
}> = ({
  name,
  wrapX = false,
  wrapY = false,
  gap = 12,
  children,
}) => {
  const className = `flex col start fill-h gap-${gap}`;
  return (
    <SelectableScope
      className={className}
      name={name}
      wrapX={wrapX}
      wrapY={wrapY}
      isMenu
    >{children}</SelectableScope>
  )
};

export const MenuButton = styled(Selectable)/*scss*/`
& {
  display: flex;
  flex-grow: 1;
  align-items: center;

  &>.content {
    width: 100%;
    height: auto;
    padding: 0;

    font-size: 28px;
    line-height: 28px;
  }
}
`;
export const MenuButton10 = styled(MenuButton).attrs({
  selectionGap: 10,
})/*scss*/``;
export const MenuButton20 = styled(MenuButton).attrs({
  selectionGap: 20,
})/*scss*/``;
export const MenuButton30 = styled(MenuButton).attrs({
  selectionGap: 30,
})/*scss*/``;

export const MenuButtonCentered = styled(MenuButton)/*scss*/`
& {
  &>.content {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
}
`;

export const MenuLabelPrime = styled.div/*scss*/`
& {
  font-size: 48px;
  line-height: 48px;
  font-weight: 600;
}
`;

export const MenuLabelSub = styled.div/*scss*/`
& {
  font-size: 32px;
  line-height: 32px;
  margin-left: 10px;

  .positive {
    color: rgb(var(--color-green));
  }
  .negative {
    color: rgb(var(--color-red));
  }
}
`;

export const MenuIcon = styled.div/*scss*/`
& {
  background: red;
  width: 48px;
  height: 48px;
}
`;