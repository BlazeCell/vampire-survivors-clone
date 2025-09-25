import {
  Box2,
  Color,
  DataArrayTexture,
  MathUtils,
  NearestFilter,
  Sprite,
  SpriteMaterial,
  TextureLoader,
  Vector2,
  Vector2Like,
  Vector3
} from 'three';

export const PI = Math.PI;
export const TAU = PI * 2.0;// 6.283185307179586476925286766559;
export const H_PI = PI * 0.5;
export const Q_PI = PI * 0.25;
export const ORIGIN_2 = new Vector2(0, 0);
export const UNIT_X_2 = new Vector2(1, 0);
export const UNIT_Y_2 = new Vector2(0, 1);
export const ORIGIN_3 = new Vector3(0, 0, 0);
export const UNIT_X_3 = new Vector3(1, 0, 0);
export const UNIT_Y_3 = new Vector3(0, 1, 0);
export const UNIT_Z_3 = new Vector3(0, 0, 1);

export type Vec2 = {
  x: number,
  y: number,
};
// eslint-disable-next-line @typescript-eslint/no-redeclare
export const Vec2 = (x: number, y: number): Vec2 => ({ x, y });
export type Vec3 = {
  x: number,
  y: number,
  z: number,
};
// eslint-disable-next-line @typescript-eslint/no-redeclare
export const Vec3 = (x: number, y: number, z: number): Vec3 => ({ x, y, z });
export type Vec4 = {
  x: number,
  y: number,
  z: number,
  w: number,
};
// eslint-disable-next-line @typescript-eslint/no-redeclare
export const Vec4 = (x: number, y: number, z: number, w: number): Vec4 => ({ x, y, z, w });

const posA = new Vector2();

export const openLerp = (
  start: number,
  end: number,
  interp: number
) => {
  return start + interp * end;
}

export const rotateToward = (
  src: Vector2,
  dst: Vector2,
  maxAngleDelta = PI,
  considerLength = false
) => {
  const length = considerLength ? src.length() : 1;
  
  const angleA = Math.atan2(src.y, src.x);
  const angleB = Math.atan2(dst.y, dst.x);

  let angle = angleB - angleA;
  if (angle > PI) {
    angle = -TAU + angle;
  }
  else if (angle < -PI) {
    angle = TAU + angle;
  }
  angle = angleA + MathUtils.clamp(angle, -maxAngleDelta, maxAngleDelta);

  return src.set(
    Math.cos(angle) * length,
    Math.sin(angle) * length,
  );
}

export const box2DistanceToPointSq = (box: Box2, point: Vector2Like) => {
  return posA.copy(point)
    .clamp(box.min, box.max)
    .distanceToSquared(point);  
}

// Increases size of the box by direction and scale of the vevtor
export const box2ExpandByScaleneVector = (box: Box2, vec: Vector2Like) => {
  if (vec.x < 0) {
    box.min.x += vec.x;
  }
  else {
    box.max.x += vec.x;
  }
  if (vec.y < 0) {
    box.min.y += vec.y;
  }
  else {
    box.max.y += vec.y;
  }
  return box;
}

export const pointToRenderedPointList = (point: Vector2, size = 5) => {
  return [
    point.clone().addScaledVector(UNIT_X_2, size),
    point.clone().addScaledVector(UNIT_X_2, -size),
    point.clone(),
    point.clone().addScaledVector(UNIT_Y_2, size),
    point.clone().addScaledVector(UNIT_Y_2, -size),
  ];
}

export const textureLoader = new TextureLoader();

export const loadSprite = (url: string, color = new Color('white')) => {
  let sprite: Sprite;
  const map = textureLoader.load(
    url,
    map => {
      const {
        naturalWidth: width,
        naturalHeight: height,
      } = map.image;
      sprite.scale.set(width, height, 1);
      console.log(`'${url}' fully loaded.\nSprite scale set to ${[width, height]}`);
    },
  );
  map.magFilter = NearestFilter;
  map.minFilter = NearestFilter;
  const material = new SpriteMaterial( { map, color } );
  sprite = new Sprite(material);

  return sprite;
}

export const loadTextureArray = async (
  urls: string[],
  onLoad?: (image: HTMLImageElement, url: string, index: number) => HTMLImageElement,
) => {
  const images = await Promise.all(
    urls.map((url, index) => new Promise<HTMLImageElement>(resolve => {
      const image = new Image();
      image.onload = () => {
        const result = onLoad?.(image, url, index) ?? image;
        resolve(result);
      };
      image.src = url;
    }))
  );
  let width = 1;
  let height = 1;
  images.forEach(image => {
    width = Math.max(width, image.naturalWidth);
    height = Math.max(height, image.naturalHeight);
  });
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  // @ts-ignore
  const context = canvas.getContext('2d', { willReadFrequently: true });
  
  context.scale(1, -1);
  context.translate(0, -canvas.height);
  const dataLayers = images.map((image, index) => {
    // NOTE: magenta background for debugging
    // context.fillStyle = "magenta";
    // context.fillRect(0, 0, width, height);

    context.drawImage(image, 0, height - image.height);
    const { data } = context.getImageData(0, 0, width, height);
    context.clearRect(0, 0, width, height);

    return data;
  });

  // Merge the layer data into a flat blob
  const data = new Uint8ClampedArray(dataLayers.length * dataLayers[0].length);
  dataLayers.forEach((layer, index) => data.set(layer, index * layer.length));
  
  const texture = new DataArrayTexture(
    data,
    width,
    height,
    dataLayers.length,
  );
  texture.magFilter = NearestFilter;
  texture.minFilter = NearestFilter;
  texture.needsUpdate = true;

  return texture;
}