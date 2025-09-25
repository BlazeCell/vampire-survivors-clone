import { TrinketStats } from 'src/common/equipment';
import { InfoField } from './character-data/character-data';
import { Dict } from 'src/common/utils/ts-utils';

type UpgradeProgression = {
  key: InfoField,
  levelMax: number,
  costBase: number,
  costFormula: (level: number, costBase: number) => number,
  bonusBase: TrinketStats,
  bonusFormula: (level: number, bonusBase: TrinketStats) => TrinketStats,
}

const costFormula_Exponential3 = (level: number, costBase: number) => level ? Math.pow(3, level - 1) * costBase : 0;
const costFormula_Exponential5 = (level: number, costBase: number) => level ? Math.pow(5, level - 1) * costBase : 0;

const bonusFormula_Linear = (level: number, bonusBase: TrinketStats) => {
  let result = <TrinketStats>Object.entries(bonusBase).reduce((result, [key, val]) => {
    result[key] = level * val;
    return result;
  }, <Dict<number>>{});

  return result;
}

const upgradeProgressions: UpgradeProgression[] = [
  {
    key: InfoField.MoveSpeed,
    levelMax: 5,
    costBase: 50,
    costFormula: costFormula_Exponential3,
    bonusBase: { moveSpeed: 10 },
    bonusFormula: bonusFormula_Linear,
  },
  {
    key: InfoField.HealthMax,
    levelMax: 5,
    costBase: 50,
    costFormula: costFormula_Exponential3,
    bonusBase: { healthMax: 10 },
    bonusFormula: bonusFormula_Linear,
  },
  {
    key: InfoField.HealthRegen,
    levelMax: 5,
    costBase: 50,
    costFormula: costFormula_Exponential3,
    bonusBase: { healthRegen: 0.1 },
    bonusFormula: bonusFormula_Linear,
  },
  {
    key: InfoField.Armor,
    levelMax: 5,
    costBase: 50,
    costFormula: costFormula_Exponential3,
    bonusBase: { armor: 0.1 },
    bonusFormula: bonusFormula_Linear,
  },
  {
    key: InfoField.Revives,
    levelMax: 2,
    costBase: 5000,
    costFormula: costFormula_Exponential5,
    bonusBase: { revives: 1 },
    bonusFormula: bonusFormula_Linear,
  },
  {
    key: InfoField.Luck,
    levelMax: 5,
    costBase: 50,
    costFormula: costFormula_Exponential3,
    bonusBase: { luck: 0.1 },
    bonusFormula: bonusFormula_Linear,
  },
  {
    key: InfoField.Growth,
    levelMax: 5,
    costBase: 50,
    costFormula: costFormula_Exponential3,
    bonusBase: { growth: 0.1 },
    bonusFormula: bonusFormula_Linear,
  },
  {
    key: InfoField.Greed,
    levelMax: 5,
    costBase: 50,
    costFormula: costFormula_Exponential3,
    bonusBase: { greed: 0.1 },
    bonusFormula: bonusFormula_Linear,
  },
  {
    key: InfoField.Domain,
    levelMax: 5,
    costBase: 50,
    costFormula: costFormula_Exponential3,
    bonusBase: { domain: 10 },
    bonusFormula: bonusFormula_Linear,
  },
  {
    key: InfoField.Power,
    levelMax: 5,
    costBase: 50,
    costFormula: costFormula_Exponential3,
    bonusBase: { power: 0.1 },
    bonusFormula: bonusFormula_Linear,
  },
  {
    key: InfoField.Piercing,
    levelMax: 3,
    costBase: 500,
    costFormula: costFormula_Exponential3,
    bonusBase: { piercing: 1 },
    bonusFormula: bonusFormula_Linear,
  },
  {
    key: InfoField.Knockback,
    levelMax: 5,
    costBase: 50,
    costFormula: costFormula_Exponential3,
    bonusBase: { knockback: 0.1 },
    bonusFormula: bonusFormula_Linear,
  },
  {
    key: InfoField.Area,
    levelMax: 5,
    costBase: 50,
    costFormula: costFormula_Exponential3,
    bonusBase: { area: 0.1 },
    bonusFormula: bonusFormula_Linear,
  },
  {
    key: InfoField.Presence,
    levelMax: 5,
    costBase: 50,
    costFormula: costFormula_Exponential3,
    bonusBase: {
      duration: 0.1,
      projectileSpeed: 0.1,
    },
    bonusFormula: bonusFormula_Linear,
  },
  {
    key: InfoField.Precision,
    levelMax: 5,
    costBase: 50,
    costFormula: costFormula_Exponential3,
    bonusBase: { precision: 0.1 },
    bonusFormula: bonusFormula_Linear,
  },
  {
    key: InfoField.AttackSpeed,
    levelMax: 5,
    costBase: 50,
    costFormula: costFormula_Exponential3,
    bonusBase: { attackSpeed: 0.1 },
    bonusFormula: bonusFormula_Linear,
  },
  {
    key: InfoField.VolleyAmount,
    levelMax: 2,
    costBase: 1000,
    costFormula: costFormula_Exponential5,
    bonusBase: { volleyAmount: 1 },
    bonusFormula: bonusFormula_Linear,
  },
  {
    key: InfoField.VolleySpeed,
    levelMax: 5,
    costBase: 50,
    costFormula: costFormula_Exponential3,
    bonusBase: { volleySpeed: 0.1 },
    bonusFormula: bonusFormula_Linear,
  },
  {
    key: InfoField.Viciousness,
    levelMax: 5,
    costBase: 50,
    costFormula: costFormula_Exponential3,
    bonusBase: { viciousness: 0.1 },
    bonusFormula: bonusFormula_Linear,
  },
];

export type UpgradeLevel = {
  cost: number,
  bonus: TrinketStats,
}

export const upgradeLevels = upgradeProgressions.reduce((results, prog) => {
  let {
    key,
    levelMax,
    costBase,
    costFormula,
    bonusBase,
    bonusFormula,
  } = prog;

  const levels: UpgradeLevel[] = []

  for (let level = 0; level <= levelMax; ++level) {
    levels.push({
      cost: costFormula(level, costBase),
      bonus: bonusFormula(level, bonusBase),
    });
  }

  results[key] = levels;

  return results;
}, <Dict<UpgradeLevel[]>>{});

export type UpgradeMetadata = {
  viewed: boolean,
  level: number,
}

export const defaultUpgradeMetadata = <Dict<UpgradeMetadata>>{
  [InfoField.MoveSpeed]: {
    viewed: false,
    level: 0,
  },
  [InfoField.HealthMax]: {
    viewed: false,
    level: 3,
  },
  [InfoField.HealthRegen]: {
    viewed: false,
    level: 2,
  },
  [InfoField.Armor]: {
    viewed: false,
    level: 0,
  },
  [InfoField.Revives]: {
    viewed: false,
    level: 0,
  },
  [InfoField.Luck]: {
    viewed: false,
    level: 0,
  },
  [InfoField.Growth]: {
    viewed: false,
    level: 0,
  },
  [InfoField.Greed]: {
    viewed: false,
    level: 0,
  },
  [InfoField.Domain]: {
    viewed: false,
    level: 0,
  },
  [InfoField.Power]: {
    viewed: false,
    level: 0,
  },
  [InfoField.Piercing]: {
    viewed: false,
    level: 0,
  },
  [InfoField.Knockback]: {
    viewed: false,
    level: 0,
  },
  [InfoField.Area]: {
    viewed: false,
    level: 0,
  },
  [InfoField.Presence]: {
    viewed: false,
    level: 0,
  },
  [InfoField.Precision]: {
    viewed: false,
    level: 0,
  },
  [InfoField.AttackSpeed]: {
    viewed: false,
    level: 0,
  },
  [InfoField.VolleyAmount]: {
    viewed: false,
    level: 0,
  },
  [InfoField.VolleySpeed]: {
    viewed: false,
    level: 0,
  },
  [InfoField.Viciousness]: {
    viewed: false,
    level: 0,
  },
};

