import pack from 'bin-pack';
import { createCanvas, Image } from 'canvas';
import fs from 'fs';
import fsPromises from 'fs/promises';
import { uniq } from 'lodash-es';

export type NamedImage = Image & {
  name: string,
  originalName?: string,
  x: number,
  y: number,
};

export type AtlasMetadata = {
  atlasName: string,
  fileAtlasBase: string,
  fileAtlasNormal: string,
  fileAtlasEmissive: string,
  spriteNames: string[],
  spriteFramesCode: string,
  width: number,
  height: number,
}

let indexRamp = 0;
let rampStartTime = 0;
export const rampedDelay = async <T = any>(func: () => Promise<T>) => {
  return new Promise<T>(resolve => {
    if (rampStartTime === 0) {
      rampStartTime = Date.now();
    }
    const delay = rampStartTime + (indexRamp++ * 10) - Date.now();
    setTimeout(() => {
      resolve(func());
    }, delay);
  });
};

const APPEND_ATLAS_BASE_LAYER_FILENAME_COMMENT = '// {APPEND ATLAS BASE LAYER FILENAME HERE}';
const APPEND_ATLAS_NORMAL_LAYER_FILENAME_COMMENT = '// {APPEND ATLAS NORMAL LAYER FILENAME HERE}';
const APPEND_ATLAS_EMISSIVE_LAYER_FILENAME_COMMENT = '// {APPEND ATLAS EMISSIVE LAYER FILENAME HERE}';
const APPEND_ATLAS_FRAMES_COMMENT = '// {APPEND ATLAS FRAMES HERE}';
export const dirOutputSpriteSheets = 'public/assets/spriteSheets';
export const dirOutputCodeGenerated = 'src/data/generated';

export const regenDir = (dir: string) => {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true });
  }
  fs.mkdirSync(dir);
}

let layerIndex = 0;
let spriteIndex = 0;

export const genAtlasLayer = async (
  atlasName: string,
  baseImages: NamedImage[],
) => {
  const padding = 1;
  baseImages.forEach(image => {
    image.width += padding;
    image.height += padding;
  });

  // Remove the non-diffuse images from the base images
  const normalImages: NamedImage[] = [];
  const emissiveImages: NamedImage[] = [];
  for (let index = baseImages.length - 1; index > -1; --index) {
    const image = baseImages[index];
    image.originalName = image.name;

    // Remove file extension
    image.name = image.name.split('.')[0];

    // Kebob case
    image.name = image.name
      .replaceAll('_', '-')
      .replaceAll(' ', '-')
      .toLowerCase()
    ;

    // Remove the diffuse part of the name if it exists
    if (image.name.includes('-diffuse')) {
      image.name = image.name.replace('-diffuse', '');
    }
    // Move the image to the normal list if it's a normal image
    else
    if (image.name.includes('-normal')) {
      image.name = image.name.replace('-normal', '');
      baseImages.splice(index, 1);
      normalImages.push(image);
    }
    // Move the image to the emissive list if it's an emissive image
    else
    if (image.name.includes('-emissive')) {
      image.name = image.name.replace('-emissive', '');
      baseImages.splice(index, 1);
      emissiveImages.push(image);
    }
  }

  let baseImagesToRemove: NamedImage[] = [];
  emissiveImages.forEach(imageEmissive => {
    if (!baseImages.some(x => x.name === imageEmissive.name)) {
      const indexNum = imageEmissive.name.lastIndexOf('-');
      const nameAlpha = imageEmissive.name.substring(0, indexNum);
      const imageBase = baseImages.find(x => x.name.includes(nameAlpha));
      
      if (imageBase) {

        const imageNew = <NamedImage>new Image();
        imageNew.src = imageBase.src;
        imageNew.width = imageBase.width;
        imageNew.height = imageBase.height;
        imageNew.name = imageEmissive.name;
        baseImages.push(imageNew);
        baseImagesToRemove.push(imageBase);
      }
      else {
        console.error(`ERROR: [gen-utils:genAtlasLayer] emissive image '${imageEmissive.originalName}' does not have a matching base image! The base image should have the same name with the '-emissive' part either omitted or replaced by '-diffuse', and the name should either have no number or the same number as the emissive image`);
      }
    }
  });

  // Remove the base images that have been flagged for removal
  baseImagesToRemove = uniq(baseImagesToRemove);
  baseImagesToRemove.forEach(image => {
    const index = baseImages.indexOf(image);
    baseImages.splice(index, 1);
  });

  // Sort by name
  baseImages.sort((a, b) => a.name < b.name ? -1 : 1);

  // NOTE: `inPlace` defines the `x` and `y` props on the images
  const atlasSize = pack(baseImages, { inPlace: true });

  let {
    width,
    height,
  } = atlasSize;

  width += padding;
  height += padding;

  console.log('[gen-utils:genAtlasLayer] atlas size', { width, height });

  if (width > 2048 || height > 2048) {
    console.error('ERROR: [gen-utils:genAtlasLayer] atlas size exceeds 2048!');
  }

  const canvas = createCanvas(width, height);
  const context = canvas.getContext('2d');

  // NOTE: Sets a magenta background for debugging
  // context.fillStyle = '#F0F';
  // context.fillRect(0, 0, width, height);

  const z = layerIndex++;

  const spriteNames: string[] = [];
  const spriteFrameSnippetObjs = baseImages.map((image) => {
    // Offset all sprites by padding
    image.x += padding;
    image.y += padding;

    const {
      name,
      x,
      y,
      naturalWidth: imageWidth,
      naturalHeight: imageHeight,
    } = image;

    // Invert the y value for drawing because canvas has y axis
    //  increase downwards, while webgl increases upward
    const drawY = height - (y + imageHeight);
    context.drawImage(
      image,
      x,
      drawY
    );

    let spriteName = name;

    const tokens = spriteName.split('-');
    let nameIndex = 1;
    // Extract the name index if it exists in the name
    if (!isNaN(parseInt(tokens[tokens.length - 1]))) {
      nameIndex = parseInt(<string>tokens.pop());
    }
    spriteName = tokens.join('-')
      // Camel case
      .replace(/-./g, x => x[1].toUpperCase())
    ;

    const indexedSpriteName = `${atlasName}_${spriteName}_${nameIndex}`;
    spriteNames.push(indexedSpriteName);

    return {
      spriteName: indexedSpriteName,
      index: spriteIndex++,
      x,
      y,
      z,
      width: imageWidth,
      height: imageHeight,
    };
  });

  const spriteFrameSnippets = spriteFrameSnippetObjs.map(obj => {
    const {
      spriteName,
      index,
      x,
      y,
      z,
      width,
      height,
    } = obj;

    return /* ts */`
      ${spriteName}: {
        index: ${index},
        x: ${x},
        y: ${y},
        z: ${z},
        width: ${width},
        height: ${height},
      },
`;
  });

  //
  // BASE
  //
  let fileAtlasBase: string;
  {
    // Write the base sprite sheet
    const bufferBase = canvas.toBuffer('image/png');
    fileAtlasBase = `${dirOutputSpriteSheets}/${atlasName}.png`;
    await fsPromises.writeFile(fileAtlasBase, bufferBase);
    console.log(`[gen-utils:genAtlasLayer] output base atlas '${fileAtlasBase}'`);
  }

  //
  // NORMAL
  //
  let fileAtlasNormal: string;
  {
    // Color all visible pixels blue for a default normal map
    const canvasData = context.getImageData(0, 0, width, height);
    const data = canvasData.data;
    for (let index = 0; index < data.length; index += 4) {
      if (data[index + 3] > 0) {
        data[index + 0] = 127;
        data[index + 1] = 127;
        data[index + 2] = 255;
      }
    }
    context.putImageData(canvasData, 0, 0);
  
    // Overwrite the base sprites with normal sprites
    while (normalImages.length) {
      const imageNormal = <NamedImage>normalImages.pop();
      const imageBase = baseImages.find(x => x.name === imageNormal.name);
  
      if (!imageBase) {
        console.error(`ERROR: [gen-utils:genAtlasLayer] normal image '${imageNormal.originalName}' does not have a matching base image!`);
        continue;
      }
  
      if (
        imageBase.naturalWidth !== imageNormal.naturalWidth ||
        imageBase.naturalHeight !== imageNormal.naturalHeight
      ) {
        console.error(`ERROR: [gen-utils:genAtlasLayer] normal image '${imageNormal.originalName}' has different dimensions than base image '${imageBase.originalName}'!`);
      }
  
      // Invert the y value for drawing because canvas has y axis
      //  increase downwards, while webgl increases upward
      const drawX = imageBase.x;
      const drawY = height - (imageBase.y + imageNormal.naturalHeight);
  
      context.clearRect(
        drawX,
        drawY,
        imageNormal.naturalWidth,
        imageNormal.naturalHeight,
      );
  
      context.drawImage(
        imageNormal,
        drawX,
        drawY
      );
    }
  
    // Write the normal sprite sheet
    const bufferNormal = canvas.toBuffer('image/png');
    fileAtlasNormal = `${dirOutputSpriteSheets}/${atlasName}_normal.png`;
    await fsPromises.writeFile(fileAtlasNormal, bufferNormal);
    console.log(`[gen-utils:genAtlasLayer] output normal atlas '${fileAtlasNormal}'`);
  }

  //
  // EMISSIVE
  //
  let fileAtlasEmissive: string;
  {
    // Default the emissive map to fully transparent
    context.clearRect(0, 0, width, height);
  
    // Add the emissive sprites
    while (emissiveImages.length) {
      const imageEmissive = <NamedImage>emissiveImages.pop();
      const imageBase = baseImages.find(x => x.name === imageEmissive.name);
  
      if (!imageBase) {
        console.error(`ERROR: [gen-utils:genAtlasLayer] emissive image '${imageEmissive.originalName}' does not have a matching base image!`);
        continue;
      }
  
      if (
        imageBase.naturalWidth !== imageEmissive.naturalWidth ||
        imageBase.naturalHeight !== imageEmissive.naturalHeight
      ) {
        console.error(`ERROR: [gen-utils:genAtlasLayer] emissive image '${imageEmissive.originalName}' has different dimensions than base image '${imageBase.originalName}'!`);
      }
  
      // Invert the y value for drawing because canvas has y axis
      //  increase downwards, while webgl increases upward
      const drawX = imageBase.x;
      const drawY = height - (imageBase.y + imageEmissive.naturalHeight);
  
      context.clearRect(
        drawX,
        drawY,
        imageEmissive.naturalWidth,
        imageEmissive.naturalHeight,
      );
  
      context.drawImage(
        imageEmissive,
        drawX,
        drawY
      );
    }
  
    // Write the emissive sprite sheet
    const bufferEmissive = canvas.toBuffer('image/png');
    fileAtlasEmissive = `${dirOutputSpriteSheets}/${atlasName}_emissive.png`;
    await fsPromises.writeFile(fileAtlasEmissive, bufferEmissive);
    console.log(`[gen-utils:genAtlasLayer] output emissive atlas '${fileAtlasEmissive}'`);
  }

  const spriteFramesCode = spriteFrameSnippets
    .join('')
    .replaceAll('\n\n', '\n');

  const atlasMetadata: AtlasMetadata = {
    atlasName,
    fileAtlasBase,
    fileAtlasNormal,
    fileAtlasEmissive,
    spriteNames,
    spriteFramesCode,
    width,
    height,
  };
  genAtlasCode(atlasMetadata);

  return atlasMetadata;
}


//
// GEN ATLAS CODE
//
const genAtlasCode = (
  atlasMetadata: AtlasMetadata,
) => {
  const fileSpritesCode = `${dirOutputCodeGenerated}/sprite-atlas.ts`;
  
  let spritesCode = (
    fs.existsSync(fileSpritesCode) &&
    fs.readFileSync(fileSpritesCode, { encoding: 'utf8' })
  ) || '';

  if (!spritesCode) {
    spritesCode = /* ts */`
/// DO NOT EDIT
///
/// THIS FILE IS GENERATED BY:
/// gen-scripts/gen-utils.ts: genAtlasCode()
///
/// TO UPDATE, RUN:
/// npm run gen

import { Dictionary } from 'lodash';
import { loadTextureArray, Vec2 } from 'src/common/utils/three-utils';
import { Texture } from 'three';

export type SpriteFrame = {
  index: number,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
};

export type SpriteFramePivoted = {
  frame: SpriteFrame,
  pivot?: Vec2,
};

export class SpriteAtlas {
  mapBase: Texture;
  mapNormal: Texture;
  mapEmissive: Texture;
  width: number;
  height: number;
  depth: number;
  frames: Dictionary<SpriteFrame>;
  untilLoaded: Promise<void>;

  constructor() {
    // All fields except \`frames\` will be set by the \`load()\` function
    this.mapBase = null;
    this.mapNormal = null;
    this.mapEmissive = null;
    this.width = 0;
    this.height = 0;
    this.depth = 0;
    const load = async () => {
      this.mapBase = await loadTextureArray([${APPEND_ATLAS_BASE_LAYER_FILENAME_COMMENT}
      ]);
      this.mapNormal = await loadTextureArray([${APPEND_ATLAS_NORMAL_LAYER_FILENAME_COMMENT}
      ]);
      this.mapEmissive = await loadTextureArray([${APPEND_ATLAS_EMISSIVE_LAYER_FILENAME_COMMENT}
      ]);
      this.width = this.mapBase.image.width;
      this.height = this.mapBase.image.height;
      this.depth = this.mapBase.image.depth;
    };
    this.untilLoaded = load();
    this.frames = {
${APPEND_ATLAS_FRAMES_COMMENT}
    };
  }
}

export const spriteAtlas = new SpriteAtlas();
`;
  }

  let {
    fileAtlasBase,
    fileAtlasNormal,
    fileAtlasEmissive,
    spriteFramesCode,
  } = atlasMetadata;

  // Remove the base folder from the path
  fileAtlasBase = fileAtlasBase.substring(fileAtlasBase.indexOf('/') + 1);
  fileAtlasNormal = fileAtlasNormal.substring(fileAtlasNormal.indexOf('/') + 1);
  fileAtlasEmissive = fileAtlasEmissive.substring(fileAtlasEmissive.indexOf('/') + 1);

  spritesCode = spritesCode
    .replace(
      APPEND_ATLAS_BASE_LAYER_FILENAME_COMMENT,
      /* ts */`
        '${fileAtlasBase}',${APPEND_ATLAS_BASE_LAYER_FILENAME_COMMENT}`
    )
    .replace(
      APPEND_ATLAS_NORMAL_LAYER_FILENAME_COMMENT,
      /* ts */`
        '${fileAtlasNormal}',${APPEND_ATLAS_NORMAL_LAYER_FILENAME_COMMENT}`
    )
    .replace(
      APPEND_ATLAS_EMISSIVE_LAYER_FILENAME_COMMENT,
      /* ts */`
        '${fileAtlasEmissive}',${APPEND_ATLAS_EMISSIVE_LAYER_FILENAME_COMMENT}`
    )
    .replace(
      APPEND_ATLAS_FRAMES_COMMENT,
      `${spriteFramesCode}${APPEND_ATLAS_FRAMES_COMMENT}`
    );

  fs.writeFileSync(fileSpritesCode, spritesCode, { flush: true });
};

export const touchFile = async (path: fs.PathLike, callback = () => {}) => {
  return new Promise<void>(resolve => {
    setTimeout(async () => {
      await fs.utimes(path, new Date(), new Date(), () => {
        callback();
        resolve();
      });
    }, 4000);
  })
}