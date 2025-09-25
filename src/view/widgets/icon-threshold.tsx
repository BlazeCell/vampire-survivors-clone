import classNames from 'classnames';
import { FC } from 'react';
import { usePrev } from 'src/common/utils/react-prev-hook';
import styled from 'styled-components';
import { Color } from 'three';

const Root = styled.svg/*scss*/`
& {
  transition-property: margin-top;

  &:not(.pop) {
    margin-top: 0;
    transition-duration: 0.6s;
  }
  &.pop {
    margin-top: 10px;
    transition-duration: 0.0s;
  }
}
`;

type Props = Partial<{
  interp: number,
  size: number,
  round: number,
  thickness: number,
  steps: number,
  stepGap: number,
  colorInner: string,
  colorOuterFilledStart: string,
  colorOuterFilledEnd: string,
  colorOuterEmpty: string,
}>;

export const IconThreshold: FC<Props> = ({
  interp = 0,
  size = 100,
  round = 20,
  thickness = 10,
  colorInner = 'red',
  colorOuterFilledStart = '#005555',
  colorOuterFilledEnd = '#00FFFF',
  colorOuterEmpty = '#333',
}) => {
  const prevInterp = usePrev(interp);
  const pop = interp < prevInterp;

  const subSize = size - thickness;
  const subThickness = thickness * 0.5;

  const sizeL = subSize - (round * 2);
  const roundL = round * Math.PI * 0.5;
  const offsetRatio = sizeL / (sizeL + roundL);

  const strokeColor = new Color(colorOuterFilledStart).lerp(new Color(colorOuterFilledEnd), interp);

  return (
    <Root
      width={size}
      height={size}
      shapeRendering="crispEdges" 
      className={classNames({
        pop,
      })}
    >
      <rect
        x={subThickness}
        y={subThickness}
        width={subSize}
        height={subSize}
        rx={round}
        pathLength="1"
        strokeDasharray="1 0"
        strokeDashoffset={-0.125 * offsetRatio}
        strokeWidth={thickness}
        stroke={colorOuterEmpty}
        fill={colorInner}
      />
      <rect
        x={subThickness}
        y={subThickness}
        width={subSize}
        height={subSize}
        rx={round}
        pathLength="1"
        strokeDasharray={`${interp} ${1 - interp}`}
        strokeDashoffset={-0.125 * offsetRatio}
        strokeWidth={thickness}
        strokeLinecap='round'
        stroke={`#${strokeColor.getHexString()}`}
        fill="none"
      />
    </Root>
  );
};
