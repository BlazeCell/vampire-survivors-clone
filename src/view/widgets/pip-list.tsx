import classNames from 'classnames';
import { FC } from 'react';
import { nmap } from 'src/common/utils/utils';
import { Flex, PropsFlex } from 'src/view/widgets/layout';
import styled from 'styled-components';

const Pip = styled.div/*scss*/`
& {
  flex-grow: 1;
  background: rgb(var(--color-black-3));
  border-radius: 3px;

  &.pending {
    background: rgb(var(--color-green));
  }
  &.filled {
    background: rgb(var(--color-cyan));

    &.pending {
      background: rgb(var(--color-red));
    }
  }
}
`;

type Props = PropsFlex & {
  max?: number,
  val?: number,
  target?: number,
  pipSize?: number,
};

export const PipList: FC<Props> = ({
  className,
  col = false,
  gap = 5,
  max = 5,
  val = 0,
  target = null,
  pipSize = 20,
  ...propsFlex
}) => {
  const row = !col;

  target = target ?? val;
  const valUpper = Math.min(val, target);
  const valLower = Math.max(val, target);

  return (
    <Flex
      {...propsFlex}
      row={row}
      fill-w={row}
      col={col}
      fill-h={col}
      gap={gap}
      between
    >
      {
        nmap(max, index => (
          <Pip
            key={`pip-${index}`}
            style={{
              width: col ? pipSize : 'auto',
              height: row ? pipSize : 'auto',
            }}
            className={classNames({
              filled: index < val,
              pending: index >= valUpper && index < valLower, 
            })}
          />
        ))
      }
    </Flex>
  );
}