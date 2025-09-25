import { Service } from 'typedi';

@Service()
export class ServiceSettings {
  public moveFromPlayer = false;
  public virtualThumbstickSize = 50;
  public axisDeadZone = 0.2;
  public menuRepeatInterval = 0.225;

  // constructor() {
  //   // TODO: Load settings
  // }
}