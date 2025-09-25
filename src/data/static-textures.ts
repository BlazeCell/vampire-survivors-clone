import { textureLoader } from 'src/common/utils/three-utils';
import { NearestFilter, RepeatWrapping, Texture } from 'three';

const ditherSettings = (map: Texture) => {
  map.magFilter = NearestFilter;
  map.minFilter = NearestFilter;
  map.wrapT = RepeatWrapping;
};

export const texDither01          = textureLoader.load('assets/ditherMaps/dither-01_48-dpi.png', ditherSettings);
export const texDither02          = textureLoader.load('assets/ditherMaps/dither-02_96-dpi.png', ditherSettings);
export const texDither03          = textureLoader.load('assets/ditherMaps/dither-03_48-dpi.png', ditherSettings);
export const texDither04          = textureLoader.load('assets/ditherMaps/dither-04_96-dpi.png', ditherSettings);
export const texDither05          = textureLoader.load('assets/ditherMaps/dither-05_48-dpi.png', ditherSettings);
export const texDither06          = textureLoader.load('assets/ditherMaps/dither-06_96-dpi.png', ditherSettings);
export const texDither07          = textureLoader.load('assets/ditherMaps/dither-07_48-dpi.png', ditherSettings);
export const texDither08          = textureLoader.load('assets/ditherMaps/dither-08_96-dpi.png', ditherSettings);
export const texDither09_gradient = textureLoader.load('assets/ditherMaps/dither-09_96-dpi_gradient.png', ditherSettings);
export const texDither10_gradient = textureLoader.load('assets/ditherMaps/dither-10_96-dpi_gradient.png', ditherSettings);