import classNames from 'classnames';
import { FC, ReactElement, useEffect, useRef, useState } from 'react';
import { getDomProp } from 'src/common/utils/react-get-dom-props';
import { Selectable } from 'src/view/widgets/selectable';
import styled from 'styled-components';


const Root = styled(Selectable).attrs({
  selectionGap: 16,
})/*scss*/`
& {
  flex-grow: 1;

  &>.content {
    display: flex;
    justify-content: center;
    padding: 0;
  }
}
`;

const Icons = styled.div/*scss*/`
& {
  position: relative;
  width: 76px;
  height: 80px;
}
`;

const Icon = styled.div/*scss*/`
& {
  position: absolute;
  bottom: 0;
  right: 0;

  transition-property: width, height, transform;
  transition-duration: 0.3s;
  transition-timing-function: cubic-bezier(0.4,0,0.5,2.0) 0.1s;

  &.red {
    background: red;
  }
  &.yellow {
    background: yellow;
  }
  &:not(.small) {
    font-weight: 600;
    width: 64px;
    height: 64px;
    transform: translate(-12px, -16px);
    z-index: 10;
  }
  &.small {
    width: 32px;
    height: 32px;
    transform: translate(0px, 0px);
    z-index: 20;
  }
}
`;

const Names = styled.div/*scss*/`
& {
  position: relative;
  flex-grow: 0;
  width: 200px;
}
`;

const Name = styled.span/*scss*/`
& {
  position: absolute;
  overflow: hidden;
  padding: 0 12px;

  transition-property: top, left, height, font-size, line-height;
  transition-duration: 0.3s;
  transition-timing-function: cubic-bezier(0.4,0,0.5,2.0) 0.1s;

  &:not(.small) {
    top: 0;
    left: -12px;
    height: 48px;
    font-size: 40px;
    line-height: 48px;
  }
  &.small {
    top: 48px;
    left: 0px;
    height: 32px;
    font-size: 24px;
    line-height: 32px;
  }
}
`;

type Props = Partial<{
  toggled: boolean,
  labelUntoggled: string,
  labelToggled: string | ReactElement,
  onSelect: (toggled: boolean) => void,
}>;

export const ToggleLabel: FC<Props> = ({
  toggled = false,
  labelUntoggled = '[Label A]',
  labelToggled = '[Label B]',
  onSelect = null,
}) => {
  const refsNames = [
    useRef<HTMLSpanElement>(null),
    useRef<HTMLSpanElement>(null),
  ];
  const [nameWidth, setNameWidth] = useState(200);

  useEffect(() => {
    setTimeout(async () => {
      const nameWidths = await Promise.all([
        getDomProp<number>(<Name>{labelUntoggled}</Name>, 'scrollWidth'),
        getDomProp<number>(<Name>{labelToggled}</Name>, 'scrollWidth'),
      ])

      const nameWidth = Math.max(...nameWidths);

      setNameWidth(nameWidth);
    });
  }, [
    labelUntoggled,
    labelToggled,
  ]);

  return (
    <Root
      onSelect={onSelect ? () => onSelect(toggled) : null}
    >
      <Icons>
        <Icon
          className={classNames('red', {
            small: toggled,
          })}
        />
        <Icon
          className={classNames('yellow', {
            small: !toggled,
          })}
        />
      </Icons>
      <Names style={{ width: nameWidth }}>
        <Name
          ref={refsNames[0]}
          className={classNames({
            small: toggled,
          })}
        >{labelUntoggled}</Name>
        <Name
          ref={refsNames[1]}
          className={classNames({
            small: !toggled,
          })}
        >{labelToggled}</Name>
      </Names>
    </Root>
  );
}