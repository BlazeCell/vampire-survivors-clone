import { FC } from 'react';
import { use$ } from 'src/common/utils/react-rxjs-hook';
import { ServiceApp } from 'src/state/services/service-app';
import { WeaponCooldowns } from 'src/view/overlays/hud-widgets/weapon-cooldowns';
import styled from 'styled-components/macro';
import Container from 'typedi';

const Root = styled.div/*scss*/`
& {
  position: absolute;
  inset: 0;
}
`;

const Debug = styled.div/*scss*/`
& {
  position: absolute;
  top: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.3);
}
`;

const _app = Container.get(ServiceApp);
export const Hud: FC = () => {
  const state = use$(_app.$);
  const debug = use$(_app.debug$);

  return !!state && (
    <Root>
      <Debug>
        <pre>FPS: {state.fps.toFixed(2)}</pre>
        {
          Object.entries(state.perfs).map(([name, measure]) => (
            <div key={name}>
              <pre>{name}:</pre>
              <pre>  H: {measure.high?.toFixed(6)} ms</pre>
              <pre>  A: {measure.average?.toFixed(6)} ms</pre>
              <pre>  L: {measure.low?.toFixed(6)} ms</pre>
            </div>
          ))
        }
        {
          debug &&
          <pre>Debug: {debug}</pre>
        }
      </Debug>
      <WeaponCooldowns />
      {/* <img
        src="assets/atlases/general.png"
        // width="224"
        // height="196"
        width="448"
        height="392"
        style={{
          imageRendering: 'pixelated'
        }}
      /> */}
    </Root>
  );
}