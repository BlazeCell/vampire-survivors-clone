import { FC, ReactNode, useEffect, useRef, useState } from 'react';
import { addListener, removeListener, removeAllListeners } from 'src/common/utils/listener-utils';
import styled from 'styled-components/macro';
import { usePrev } from 'src/common/utils/react-prev-hook';
import { durationCloseFull, durationFlipFull, durationOpenFull } from 'src/common/game/game-state';

const easeClose = /*scss*/`cubic-bezier(0.5,-0.6,1.0,1.0)`;
const easeOpen  = /*scss*/`cubic-bezier(0.4, 0.0,0.5,1.2)`;

const Root = styled.div/*scss*/`
& {
  position: absolute;
  inset: 0;
}
`;

const Pane = styled.foreignObject/*scss*/`
& {
  transform-origin: 300px center;
  width: 600px;
  height: 1020px;
  background: rgba(var(--color-blue),0.68);
  color: rgb(var(--color-white-1));
  overflow: visible;

  &>* {
    opacity: 1.0;
  }

  * {
    overflow: visible;
  }
}
`;

const PaneContainer = styled.g/*scss*/`
& {
  transition-property: scale;
  scale: 1.0 1.0;

  &>path {
    fill: rgba(var(--color-blue),0.25);
    transition-property: d;
  }
  
  &>${Pane} {
    translate: -300px -510px;
    transition-property: scale;
    scale: 1.0 1.0;
  }
}
`;

const Projection = styled.g/*scss*/`
& * {
  transition-timing-function: inherit;
  transition-duration: inherit;
}

&.focus {
  &>${PaneContainer} {
    &>${Pane} {
      background: rgba(var(--color-blue),0.75);
      box-shadow: 0 0 12px 6px rgba(var(--color-hover),0.75);
    }
  }
}

&:not(.open) {
  // Guard against input during transitions
  pointer-events: none;

  transition-property: scale;
  transition-timing-function: ${easeClose};
  &.delay-0 {
    transition-duration: calc(${durationCloseFull}s - 0.2s);
  }
  &.delay-1 {
    transition-duration: calc(${durationCloseFull}s - 0.1s);
  }
  &.delay-2 {
    transition-duration: calc(${durationCloseFull}s - 0.0s);
  }

  scale: 0;
}

&.open {
  transition-property: scale;
  transition-timing-function: ${easeOpen};
  &.delay-0 {
    transition-duration: calc(${durationOpenFull}s - 0.2s);
  }
  &.delay-1 {
    transition-duration: calc(${durationOpenFull}s - 0.1s);
  }
  &.delay-2 {
    transition-duration: calc(${durationOpenFull}s - 0.0s);
  }

  scale: 1.0;
}

&.left {
  &>${PaneContainer} {
    translate: -630px -900px;

    &>path {
      d: path('\
M 630,900 \
L -300,510 \
L 300,510 \
L 300,-510 \
z');
    }
  }
}

&.center {
  &>${PaneContainer} {
    translate: 0px -900px;

    &>path {
      d: path('\
M 0,900 \
L -300,510 \
L 300,510 \
z');
    }
  }
}

&.right {
  &>${PaneContainer} {
    translate: 630px -900px;

    &>path {
      d: path('\
M -630,900 \
L 300,510 \
L -300,510 \
L -300,-510 \
z');
    }
  }
}

&.flip {
  // Guard against input during transitions
  pointer-events: none;

  transition-timing-function: ease-in;

  &.delay-0 {
    transition-duration: calc(${durationFlipFull}s - 0.2s);
  }
  &.delay-1 {
    transition-duration: calc(${durationFlipFull}s - 0.1s);
  }
  &.delay-2 {
    transition-duration: calc(${durationFlipFull}s - 0.0s);
  }

  &>${PaneContainer} {
    &>${Pane} {
      transition-property: scale;
      scale: 0.0 1.0;

      &>* {
        transition-property: opacity;
        opacity: 0.0;
      }
    }
  }

  &.left {
    &>${PaneContainer} {
      &>path {
        d: path('\
M 630,900 \
L 0,510 \
L 0,510 \
L 0,-510 \
z');
      }
    }
  }
  &.center {
    &>${PaneContainer} {
      &>path {
        d: path('\
M 0,900 \
L 0,510 \
L 0,510 \
z');
      }
    }
  }
  &.right {
    &>${PaneContainer} {
      &>path {
          d: path('\
  M -630,900 \
  L 0,510 \
  L 0,510 \
  L 0,-510 \
  z');
      }
    }
  }

  }
}
`;

const Projector = styled.svg/*scss*/`
& {
  position: absolute;
  top: 0;
  left: 50%;
  margin-left: -960px;
  width: 1920px;
  height: 1080px;
}
`;

export const PanesProjector: FC<{
  left?: ReactNode,
  center?: ReactNode,
  right?: ReactNode,
  focusLeft?: boolean,
  focusCenter?: boolean,
  focusRight?: boolean,
}> = ({
  left = null,
  center = null,
  right = null,
  focusLeft = false,
  focusCenter = false,
  focusRight = false,
}) => {
  const nextNodes = [
    left,
    center,
    right,
  ];
  const [nodes, setNodes] = useState(nextNodes);
  const prevNextNodes = usePrev<ReactNode[]>(nextNodes);
  const focusNodes = [
    focusLeft,
    focusCenter,
    focusRight,
  ];

  const refs = [
    useRef<SVGGElement>(null),
    useRef<SVGGElement>(null),
    useRef<SVGGElement>(null),
  ];

  useEffect(() => {
    const currNodes = [...nodes];
    const transitions: {
      index: number,
      elem: SVGGElement,
      next: ReactNode,
      open: boolean,
      flip: boolean,
      delayIndex?: number,
    }[] = [];
    for (let index = 0; index < nextNodes.length; ++index) {
      const elem = refs[index].current;
      const next = nextNodes[index];
      const prev = prevNextNodes[index];

      // Only transition if the panel has changed
      if (next !== prev) {
        const open = !!next;
        const flip = open && !!prev;

        transitions.push({
          index,
          elem,
          next,
          open,
          flip,
        });
      }
    }

    let nextDelayIndex = 0;
    for (let index = transitions.length - 1; index > -1; --index) {
      const transition = transitions[index];
      if (!transition.open) {
        transition.delayIndex = nextDelayIndex++;
      }
    }
    for (let indexT = 0; indexT < transitions.length; ++indexT) {
      const transition = transitions[indexT];
      if (transition.open) {
        transition.delayIndex = nextDelayIndex++;
      }

      const {
        index,
        elem,
        next,
        open,
        flip,
        delayIndex,
      } = transition;

      removeAllListeners(elem, 'transitionend');
      const listener = event => {
        if (!open) {
          currNodes[index] = next;
          setNodes([...currNodes]);
        }
        else
        if (flip) {
          elem.classList.remove('flip');
          currNodes[index] = next;
          setNodes([...currNodes]);
        }

        removeListener(elem, 'transitionend', listener);
      }
      addListener(elem, 'transitionend', listener);

      elem.classList.remove(`delay-0`, `delay-1`, `delay-2`);
      elem.classList.add(`delay-${delayIndex}`);
      if (open) {
        elem.classList.add('open');
        if (!flip) {
          currNodes[index] = next;
        }
      }
      else {
        elem.classList.remove('open');
      }
      if (flip) {
        elem.classList.add('flip');
      }
      else {
        elem.classList.remove('flip');
      }
    }
    setNodes(currNodes);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    left,
    right,
    center,
  ]);

  // Flag which projection is focused
  useEffect(() => {
    for (let index = 0; index < focusNodes.length; ++index) {
      const elem = refs[index].current;
      const focus = focusNodes[index];
      if (focus) {
        elem.classList.add('focus');
      }
      else {
        elem.classList.remove('focus');
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, focusNodes);

  return (
    <Root>
      <Projector
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="none"
      >
        <g
          transform="translate(960,1440)"
        >
          {
            // left projection
            <Projection
              ref={refs[0]}
              className="left"
            >
              <PaneContainer>
                <path />
                <Pane>{nodes[0]}</Pane>
              </PaneContainer>
            </Projection>
          }

          {
            // right projection
            <Projection
              ref={refs[2]}
              className="right"
            >
              <PaneContainer>
                <path />
                <Pane>{nodes[2]}</Pane>
              </PaneContainer>
            </Projection>
          }

          {
            // center projection
            <Projection
              ref={refs[1]}
              className="center"
            >
              <PaneContainer>
                <path />
                <Pane>{nodes[1]}</Pane>
              </PaneContainer>
            </Projection>
          }
        </g>
      </Projector>
    </Root>
  );
};