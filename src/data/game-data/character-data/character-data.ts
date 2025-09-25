import { TrinketStats, WeaponConfig } from 'src/common/equipment';
import { PrefabNode } from 'src/common/game/game-object';
import { Dict, Expand } from 'src/common/utils/ts-utils';
import { Vector4 } from 'three';

export type CharacterStats = Expand<{
  exp: number,
} & TrinketStats>;

export type CharacterData = {
  name: string,
  description: string,
  stats: CharacterStats,
  weapon: WeaponConfig,
};

export type CharacterPrefabOptions = Expand<{
  data: CharacterData,
  prefab: PrefabNode,
  color?: Vector4,
}>;

export const CharacterStatFieldLeft = {
  Power: 'power',
  Piercing: 'piercing',
  Knockback: 'knockback',
  Area: 'area',
  Duration: 'duration',
  ProjectileSpeed: 'projectileSpeed',
  Precision: 'precision',
  AttackSpeed: 'attackSpeed',
  VolleyAmount: 'volleyAmount',
  VolleySpeed: 'volleySpeed',
  Viciousness: 'viciousness',
  Luck: 'luck',
  Growth: 'growth',
  Greed: 'greed',
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type CharacterStatFieldLeft = typeof CharacterStatFieldLeft[keyof typeof CharacterStatFieldLeft];

export const CharacterStatFieldRight = {
  MoveSpeed: 'moveSpeed',
  HealthMax: 'healthMax',
  HealthRegen: 'healthRegen',
  ShieldsMax: 'shieldsMax',
  ShieldsRegen: 'shieldsRegen',
  Armor: 'armor',
  KnockbackResist: 'knockbackResist',
  DampeningResist: 'dampeningResist',
  FrostResist: 'frostResist',
  Revives: 'revives',
  RepulsionPriority: 'repulsionPriority',
  RepulsesMax: 'repulsesMax',
  RepulsesRegen: 'repulsesRegen',
  Domain: 'domain',
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type CharacterStatFieldRight = typeof CharacterStatFieldRight[keyof typeof CharacterStatFieldRight];

export const CharacterStatField = {
  ...CharacterStatFieldRight,
  ...CharacterStatFieldLeft,
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type CharacterStatField = typeof CharacterStatField[keyof typeof CharacterStatField];

export const InfoField = {
  Presence: 'presence',
  ...CharacterStatField,
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type InfoField = typeof InfoField[keyof typeof InfoField];

export type StatInfo = {
  displayName: string,
  abbrevName: string,
  image: string,
}

export const StatHighlightType = {
  None: '',
  Highlight: 'highlight',
  Positive: 'positive',
  Negative: 'negative',
}
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type StatHighlightType = typeof StatHighlightType[keyof typeof StatHighlightType];

export type StatAggregate = {
  selected: {
    base: number,
    total: number,
    baseChange: StatHighlightType,
    totalChange: StatHighlightType,
  },
  hovered?: {
    base: number,
    total: number,
    baseChange: StatHighlightType,
    totalChange: StatHighlightType,
  },
};

export type StatData = Expand<{
  name,
} & StatInfo & StatAggregate>;

export type StatInput = {
  image: string,
  name: string,
  operation: 'start' | 'add' | 'total',
  select?: number,
  selectChange?: StatHighlightType,
  hover?: number,
  hoverChange?: StatHighlightType,

};

export type StatBreakdown = Expand<StatInfo & {
  description: string,
  statInputs: StatInput[],
}>

export const characterStatsInfo: Dict<StatInfo> = {
  [InfoField.MoveSpeed]: {
    displayName: 'Move Speed',
    abbrevName: 'MSP',
    image: '',
  },
  [InfoField.HealthMax]: {
    displayName: 'Health Max',
    abbrevName: 'HPM',
    image: '',
  },
  [InfoField.HealthRegen]: {
    displayName: 'Health Regen',
    abbrevName: 'HPR',
    image: '',
  },
  [InfoField.ShieldsMax]: {
    displayName: 'Shields Max',
    abbrevName: 'SDM',
    image: '',
  },
  [InfoField.ShieldsRegen]: {
    displayName: 'Shields Regen',
    abbrevName: 'SDR',
    image: '',
  },
  [InfoField.RepulsionPriority]: {
    displayName: 'Repulsion Priority',
    abbrevName: 'RPP',
    image: '',
  },
  [InfoField.RepulsesMax]: {
    displayName: 'Repulses Max',
    abbrevName: 'RPM',
    image: '',
  },
  [InfoField.RepulsesRegen]: {
    displayName: 'Repulses Regen',
    abbrevName: 'RPR',
    image: '',
  },
  [InfoField.Armor]: {
    displayName: 'Armor',
    abbrevName: 'ARM',
    image: '',
  },
  [InfoField.KnockbackResist]: {
    displayName: 'Knockback Resist',
    abbrevName: 'KRS',
    image: '',
  },
  [InfoField.DampeningResist]: {
    displayName: 'Dampening Resist',
    abbrevName: 'DRS',
    image: '',
  },
  [InfoField.FrostResist]: {
    displayName: 'Frost Resist',
    abbrevName: 'FRS',
    image: '',
  },
  [InfoField.Revives]: {
    displayName: 'Revives',
    abbrevName: 'REV',
    image: '',
  },
  [InfoField.Luck]: {
    displayName: 'Luck',
    abbrevName: 'LUK',
    image: '',
  },
  [InfoField.Growth]: {
    displayName: 'Growth',
    abbrevName: 'GRO',
    image: '',
  },
  [InfoField.Greed]: {
    displayName: 'Greed',
    abbrevName: 'GRE',
    image: '',
  },
  [InfoField.Domain]: {
    displayName: 'Domain',
    abbrevName: 'DOM',
    image: '',
  },
  [InfoField.Power]: {
    displayName: 'Power',
    abbrevName: 'POW',
    image: '',
  },
  [InfoField.Piercing]: {
    displayName: 'Piercing',
    abbrevName: 'PRC',
    image: '',
  },
  [InfoField.Knockback]: {
    displayName: 'Knockback',
    abbrevName: 'KBK',
    image: '',
  },
  [InfoField.Area]: {
    displayName: 'Area',
    abbrevName: 'ARA',
    image: '',
  },
  [InfoField.Duration]: {
    displayName: 'Duration',
    abbrevName: 'DUR',
    image: '',
  },
  [InfoField.ProjectileSpeed]: {
    displayName: 'Projectile Speed',
    abbrevName: 'PSP',
    image: '',
  },
  [InfoField.Precision]: {
    displayName: 'Precision',
    abbrevName: 'PCN',
    image: '',
  },
  [InfoField.AttackSpeed]: {
    displayName: 'Attack Speed',
    abbrevName: 'ASP',
    image: '',
  },
  [InfoField.VolleyAmount]: {
    displayName: 'Volley Amount',
    abbrevName: 'VAM',
    image: '',
  },
  [InfoField.VolleySpeed]: {
    displayName: 'Volley Speed',
    abbrevName: 'VSP',
    image: '',
  },
  [InfoField.Viciousness]: {
    displayName: 'Viciousness',
    abbrevName: 'VIC',
    image: '',
  },
  [InfoField.Presence]: {
    displayName: 'Presence',
    abbrevName: 'PRS',
    image: '',
  },
}

export const statDescChar: Dict<string> = {
  [InfoField.MoveSpeed]: `Maximum number of pixels of movement per second, outside of knockback.`,
  [InfoField.HealthMax]: `Maxium health of this character.`,
  [InfoField.HealthRegen]: `Health recovered every second.`,
  [InfoField.ShieldsMax]: `Maxium number of charges of damage nullification.`,
  [InfoField.ShieldsRegen]: `Shield charges recovered every minute.`,
  [InfoField.RepulsionPriority]: `Weight that determines which character repulses which.`,
  [InfoField.RepulsesMax]: `Maximum number of charges of repulsion.`,
  [InfoField.RepulsesRegen]: `Repulse charges recovered every minute.`,
  [InfoField.Armor]: `
Linearly decreases damaged received.
<br>
[FinalDamage] = [Damage] - [Armor]
`,
  [InfoField.KnockbackResist]: `
Multiplicative decreases knockback duration.
[FinalDistance] = [KnockbackDistance] / [Resist]
`,
  [InfoField.DampeningResist]: `
Multiplicative decreases dampening duration.
<br>
[FinalDuration] = [DampeningDuration] / [Resist]
`,
  [InfoField.FrostResist]: `
Multiplicative decreases frost duration.
<br>
[FinalDuration] = [FrostDuration] / [Resist]
`,
  [InfoField.Revives]: `Number of times this character will revive to half health upon death.`,
  [InfoField.Luck]: `Multiplicatively increases chance of better outcomes during random calculations.`,
  [InfoField.Growth]: `Multiplicatively increases exp gain.`,
  [InfoField.Greed]: `Multiplicatively increases upgrade point gain.`,
  [InfoField.Domain]: `Pixel radius of domain. Domain affects the area collectibles begin to attract to the player and the base size of repulses.`,
  [InfoField.Power]: `Multiplicatively increases the damgage of all attacks.`,
  [InfoField.Piercing]: `Additively increases the number of enemies an attack can damage before it despawns.`,
  [InfoField.Knockback]: `Multiplicatively increases all knockback effects orginating from this character.`,
  [InfoField.Area]: `Multiplicatively increases the size of all effects orginating from this character, including repulse size.`,
  [InfoField.Duration]: `
Multiplicatively increases the duration of attacks.
<br>
[FinalDuration] = [ProjDuration] * [CharDuration]
`,
  [InfoField.ProjectileSpeed]: `
Multiplicatively increases the move speed of attacks.
<br>
[FinalSpeed] = [BaseProjSpeed] * [CharProjSpeed]
`,
  [InfoField.Precision]: `
Multiplicatively decreases attack spread.
<br>
[FinalSpread] = [Spread] / [Precision]
`,
  [InfoField.AttackSpeed]: `
Multiplicatively decreases the time between attack volleys.
<br>
[FinalVolleyDelay] = [VolleyDelay] / [AttackSpeed]
`,
  [InfoField.VolleyAmount]: `Additively increases the number of attacks in an attack volley.`,
  [InfoField.VolleySpeed]: `
Multiplicatively decreases the time between each attack launching in an attack volley.
<br>
[FinalProjLaunchDelay] = [ProjLaunchDelay] / [VolleySpeed]
`,
  [InfoField.Viciousness]: `
Multiplicatively decreases the delay before an attack can affect the same enemy again.
<br>
[FinalMultiHitDelay] = [MultiHitDelay] / [Viciousness]
`,
};

export const statDescWep: Dict<string> = {
  [InfoField.Power]: `Damage of attacks launched from this weapon.`,
  [InfoField.Piercing]: `Number enemies an attack can damage before it despawns.`,
  [InfoField.Knockback]: `Pixels of knockback attacks launched from this weapon inflict upon enemies. Mitigated by enemy's knockback resistance and movement speed.`,
  [InfoField.Area]: `Area of attacks launched from this weapon. Typically represents the diameter in pixels.`,
  [InfoField.Duration]: `Lifetime in seconds of attacks launched from this weapon.`,
  [InfoField.ProjectileSpeed]: `Move speed of attacks launched from this weapon. A value of zero means attacks from this weapon move along with the launching character.`,
  [InfoField.Precision]: `Spread and/or homing of attacks launched from this weapon.`,
  [InfoField.AttackSpeed]: `Time in seconds between attack volleys.`,
  [InfoField.VolleyAmount]: `Number of attacks in an attack volley.`,
  [InfoField.VolleySpeed]: `Time in seconds between each attack launching in an attack volley.`,
  [InfoField.Viciousness]: `Delay in seconds before an attack can affect the same enemy again.`,
};
