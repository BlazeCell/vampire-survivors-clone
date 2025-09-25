import classNames from 'classnames';
import { FC, PropsWithChildren, useLayoutEffect, useRef, useState } from 'react';
import { Expand } from 'src/common/utils/ts-utils';
import styled from 'styled-components';

const Root = styled.svg<{
  $subWidth: number,
  $subHeight: number,
  $selectionGap: number,
}>/*scss*/`
& {
  position: absolute;
  inset: 0;

  &>g {
    &>path {
      stroke-width: ${p => p.$selectionGap * 0.5};
      fill: none;
      transform-origin: center;
      d: path('\
M ${p => p.$subWidth} ${p => p.$selectionGap * 0.255} \
L ${p => p.$selectionGap * 0.255} ${p => p.$selectionGap * 0.255} \
L ${p => p.$selectionGap * 0.255} ${p => p.$subHeight} \
');
      transition: d 0.3s ease,
    }

    &.hover>path {
      stroke: rgb(var(--color-green));
    }

    &.select>path {
      stroke: rgb(var(--color-cyan));
    }
  }

  &.select.hover {
    &>g.hover {
      &>path {
        d: path('\
M ${p => p.$subWidth} ${p => p.$selectionGap * 0.75} \
L ${p => p.$selectionGap * 0.75} ${p => p.$selectionGap * 0.75} \
L ${p => p.$selectionGap * 0.75} ${p => p.$subHeight} \
');
      }
    }
  }
}
`;


type Props = Expand<PropsWithChildren<Partial<{
  name: string,
  className: string,
  selectionGap: number,
  isSelected: boolean,
  isHovered: boolean,
  disabled: boolean,
}>>>;

export const SelectionIndicator: FC<Props> = ({
  name,
  className,
  selectionGap = 10,
  isSelected = false,
  isHovered = false,
  disabled = false,
}) => {
  const ref = useRef<SVGSVGElement>(null);

  const [size, setSize] = useState({ width: 0, height: 0 });

  const {
    width,
    height,
  } = size;

  const subWidth = width <= height ? width * 0.4 : width * 0.3;
  const subHeight = height <= width ? height * 0.4 : height * 0.3;

  useLayoutEffect(() => {
    const elem = ref.current;
    const {
      clientWidth: width,
      clientHeight: height,
    } = elem.parentElement;
    if (
      size.width !== width ||
      size.height !== height
    ) {
      setSize({
        width,
        height,
      });
    }
  }, [
    ref,
    size.width,
    size.height,
  ]);

  return (
    <Root
      ref={ref}
      width={width}
      height={height}

      $subWidth={subWidth}
      $subHeight={subHeight}
      $selectionGap={selectionGap}

      className={classNames(className, {
        hover: isHovered,
        select: isSelected,
      })}
    >
      <g
        className={classNames(
          'hover',
          'transition-scale-in',
          {
            'scale-in-active': isHovered,
          }
        )}
      >
        <path style={{ scale: '1 1' }} />
        <path style={{ scale: '-1 1' }} />
        <path style={{ scale: '-1 -1' }} />
        <path style={{ scale: '1 -1' }} />
      </g>
      <g
        className={classNames(
          'select',
          'transition-scale-in',
          {
            'scale-in-active': isSelected,
          }
        )}
      >
        <path style={{ scale: '1 1' }} />
        <path style={{ scale: '-1 1' }} />
        <path style={{ scale: '-1 -1' }} />
        <path style={{ scale: '1 -1' }} />
      </g>
    </Root>
  );
};