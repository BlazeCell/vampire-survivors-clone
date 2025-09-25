import { loadImage } from 'canvas';
import fs from 'fs';
import { camelCase } from 'lodash-es';
import { genAtlasLayer, NamedImage, rampedDelay } from './gen-utils.js';

const dirAtlasInput = 'gen-scripts/atlas-input';

export const genCustomAtlases = async () => {
  const atlasNames = fs.readdirSync(dirAtlasInput);
  console.log(`[gen-custom-atlases] gen starting...`);
  await Promise.all(
    atlasNames.map(atlasName => (async () => {
      const pathAtlas = `${dirAtlasInput}/${atlasName}`;
      console.log(`[gen-custom-atlases] gen started for '${pathAtlas}'...`);

      const imageNames = fs.readdirSync(pathAtlas);
      const images = await Promise.all(
        imageNames.map(imageName =>
          rampedDelay(() =>
            loadImage(`${pathAtlas}/${imageName}`)
              .then(image => {
                const namedImage = <NamedImage>image;
                namedImage.name = imageName;
                return namedImage;
              })
          )
        )
      );
      
      atlasName = camelCase(atlasName);
      await genAtlasLayer(atlasName, images);
      console.log(`[gen-custom-atlases] atlases gen complete for '${pathAtlas}'`);
    })())
  )
}
