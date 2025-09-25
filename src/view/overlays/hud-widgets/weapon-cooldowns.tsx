import { FC } from 'react';
import { use$ } from 'src/common/utils/react-rxjs-hook';
import { ServicePlayer } from 'src/state/services/service-player';
import { IconThreshold } from 'src/view/widgets/icon-threshold';
import { Flex } from 'src/view/widgets/layout';
import Container from 'typedi';

const _player = Container.get(ServicePlayer);

export const WeaponCooldowns: FC = () => {
  const loadout = use$(_player.loadout$);

  return !!loadout?.weapons && (
    <Flex>
      {
        loadout.weapons.map(weapon => {
          const {
            delay,
            elapsedTime,
          } = weapon.intervalAttack.props;

          const interp = elapsedTime / delay;
          return (
            <IconThreshold
              key={weapon.config.name}
              interp={interp}
              round={20}
            />
          );
        })
      }
    </Flex>
  );
};