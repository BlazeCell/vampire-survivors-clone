import { debounce } from 'lodash-es';
import { useLayoutEffect, useState } from 'react';
import { use$ } from 'src/common/utils/react-rxjs-hook';
import { ServiceInit } from 'src/state/services/service-init';
import { ServiceScene } from 'src/state/services/service-scene';
import { Hud } from 'src/view/overlays/hud';
import { Menu } from 'src/view/overlays/menu';
import { PromptInput } from 'src/view/overlays/prompt-input';
import { Viewport } from 'src/view/widgets/viewport';
import styled, { StyleSheetManager } from 'styled-components/macro';
import Container from 'typedi';

const Root = styled.div/*scss*/`
&.outer {
  position: relative;
  width: 100%;
  height: 100%;

  .inner {
    position: absolute;
    top: 50%;
    left: 50%;
  }
}

@media (max-aspect-ratio: 16 / 9) {
  .outer {
    background: green;
  }
  .inner {
    width: 1920px;
    height: 1080px;
    margin-left: -960px;
    margin-top: -540px;
  }
}

@media (min-aspect-ratio: 16 / 9) {
  .outer {
    background: red;
  }
  .inner {
    width: 1920px;
    height: 1080px;
    margin-left: -960px;
    margin-top: -540px;
  }
}
@media (orientation: portrait) {
  .outer {
    background: blue;
  }
  .inner {
    width: 1080px;
    height: 1920px;
    margin-left: -540px;
    margin-top: -960px;
  }
}
`;

const calcScale = () => {
  if (window.innerWidth < window.innerHeight) {
    if (window.innerHeight / window.innerWidth < 16 / 9) {
      return window.innerHeight / 1920;
    }
    else {
      return window.innerWidth / 1080;
    }
  }
  else {
    if (window.innerWidth / window.innerHeight < 16 / 9) {
      return window.innerWidth / 1920;
    }
    else {
      return window.innerHeight / 1080;
    }
  }
};

const _scene = Container.get(ServiceScene);
const _init = Container.get(ServiceInit);
_init.load();
export const App = () => {
  const [scale, setScale] = useState(calcScale());
  useLayoutEffect(() => {
    const onResize = debounce(() => {
      setScale(calcScale());
    }, 20);
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
    }
  }, [scale]);

  const { scene } = use$(_scene.$) || {};
  return !!scene && (
    <StyleSheetManager
      disableCSSOMInjection // Renders the styles to the DOM; Not needed outside of debugging
    >
      <Root className="outer">
        <div
          className="inner"
          style={{
            transform: `scale(${scale})`,
          }}
        >
          <Viewport scene={scene} />
          <Hud />
          <PromptInput />
          <Menu />
        </div>
      </Root>
    </StyleSheetManager>
  );
}
