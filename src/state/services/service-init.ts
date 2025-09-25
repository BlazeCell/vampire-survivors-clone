import { ServicePreGame } from 'src/state/services/service-pre-game';
import Container, { Service } from 'typedi';

const _preGame = Container.get(ServicePreGame);
@Service()
export class ServiceInit {
  load = () => window.requestAnimationFrame(() =>{
    _preGame.load();
  })
}