import { FC } from 'react';
import { use$ } from 'src/common/utils/react-rxjs-hook';
import { ServiceMenu } from 'src/state/services/service-menu';
import { ServiceScene } from 'src/state/services/service-scene';
import { Flex } from 'src/view/widgets/layout';
import styled from 'styled-components/macro';
import Container from 'typedi';

const Root = styled(Flex).attrs({
  center: true,
  col: true,
})/*scss*/`
& {
  position: absolute;
  inset: 0;
  line-height: 60px;
  font-size: 60px;
}
`;

const Spacer = styled.div/*scss*/`
& {
  height: 30%;
}
`;

const _scene = Container.get(ServiceScene);
const _menu = Container.get(ServiceMenu);
export const PromptInput: FC = () => {
  const { menus } = use$(_menu.$) || {};
  const { entryActive } = use$(_scene.$) || {};
  if (entryActive && !menus?.length) {
    return (
      <Root>
        <Spacer />
        <div>Press any button to continue...</div>
      </Root>
    );
  }
  else {
    return null;
  }
}