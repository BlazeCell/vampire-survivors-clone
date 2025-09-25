export const RENDER_WiDTH = 960;
export const RENDER_HEIGHT = 540;
export const MAX_LIGHTS = 256;
export const MAX_SHADOWS = 2048;

export const CollisionLayer = {
  None                  : 0x00,
  Environment           : 0x01,
  Enemy                 : 0x02,
  PlayerProjectile      : 0x04,
  Player                : 0x08,
  Collectible           : 0x10,
  EnvironmentProjectile : 0x20,
  EnemyProjectile       : 0x40,
  Debug                 : 0x80,
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type CollisionLayer = typeof CollisionLayer[keyof typeof CollisionLayer];

export const CollisionLayerSourceToProjectile: { [layer: number]: CollisionLayer } = {
  [CollisionLayer.Environment]: CollisionLayer.EnvironmentProjectile,
  [CollisionLayer.Enemy]: CollisionLayer.EnemyProjectile,
  [CollisionLayer.Player]: CollisionLayer.Player,
};