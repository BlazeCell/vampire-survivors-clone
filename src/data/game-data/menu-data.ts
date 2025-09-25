
export const MenuType = {
  Main: 'main',
  MissionDetails: 'mission-details',
  MissionLocations: 'mission-locations',
  MissionCharacters: 'mission-characters',
  MissionUpgrades: 'mission-upgrades',
  MissionModifiers: 'mission-modifiers',
  StageRoot: 'stage-root',
  StageEquipment: 'stage-equipment',
  StageMap: 'stage-map',
  StageLevelUp: 'stage-level-up',
  StatBlock: 'stat-block',
  Logs: 'logs',
  OptionsRoot: 'options-root',
  OptionsAccessibility: 'options-accessibility',
  OptionsGraphics: 'options-graphics',
  OptionsAudio: 'options-audio',
  OptionsControls: 'options-controls',
  OptionsData: 'options-data',
  OptionsDev: 'options-dev',
  Resume: 'resume',
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type MenuType = typeof MenuType[keyof typeof MenuType];