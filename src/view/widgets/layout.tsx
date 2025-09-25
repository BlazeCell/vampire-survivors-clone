import { FC, PropsWithChildren } from 'react';
import { Expand } from 'src/common/utils/ts-utils';
import classNames from 'classnames';

export type PropsBox = Expand<Partial<PropsWithChildren<{
  className: string,
  'fill-w': boolean,
  'fill-h': boolean,
  pad: number,
  padh: number,
  padv: number,
  padl: number,
  padr: number,
  padt: number,
  padb: number,
  marg: number,
  margh: number,
  margv: number,
  margl: number,
  margr: number,
  margt: number,
  margb: number,
  gap: number,
}>>>;

export type PropsFlex = Expand<Partial<PropsBox & {
  wrap: boolean,
  grid: boolean,
  row: boolean,
  col: boolean,
  reverse: boolean,
  center: boolean,
  start: boolean,
  end: boolean,
  between: boolean,
  above: boolean,
  below: boolean,
}>>;

export const Box: FC<PropsBox> = ({
  children,
  className,
  'fill-w': fillW,
  'fill-h': fillH,
  pad,
  padh,
  padv,
  padl,
  padr,
  padt,
  padb,
  marg,
  margh,
  margv,
  margl,
  margr,
  margt,
  margb,
  gap,
}) => {
  return (
    <div
      className={classNames(
        className,
        {
          'fill-w': fillW,
          'fill-h': fillH,
          [`pad-${pad}`]: !!pad,
          [`padh-${padh}`]: !!padh,
          [`padv-${padv}`]: !!padv,
          [`padl-${padl}`]: !!padl,
          [`padr-${padr}`]: !!padr,
          [`padt-${padt}`]: !!padt,
          [`padb-${padb}`]: !!padb,
          [`marg-${marg}`]: !!marg,
          [`margh-${margh}`]: !!margh,
          [`margv-${margv}`]: !!margv,
          [`margl-${margl}`]: !!margl,
          [`margr-${margr}`]: !!margr,
          [`margt-${margt}`]: !!margt,
          [`margb-${margb}`]: !!margb,
          [`gap-${gap}`]: !!gap,
        }
      )}
    >{children}</div>
  );
};

export const Flex: FC<PropsFlex> = (props) => {
  const {
    children,
    className,
    wrap,
    grid,
    row,
    col,
    reverse,
    center,
    start,
    end,
    between,
    above,
    below,
    ...propsBox
  } = props;
  return (
    <Box
      className={classNames(
        className,
        'flex',
        {
          wrap,
          grid,
          row,
          col,
          reverse,
          center,
          start,
          end,
          between,
          above,
          below,
        }
      )}
      {...propsBox}
    >{children}</Box>
  );
};