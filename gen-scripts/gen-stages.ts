import { createCanvas, Image, loadImage } from 'canvas';
import { exec } from 'child_process';
import fs from 'fs';
import { camelCase, flatMap, uniq } from 'lodash-es';
import { Vector2 } from 'three';
import { ORIGIN_2, TAU, Vec2 } from '../src/common/utils/three-utils.js';
import { NDict } from '../src/common/utils/ts-utils.js';
import { decToBin } from '../src/common/utils/utils.js';
import { dirOutputCodeGenerated, genAtlasLayer, NamedImage, regenDir } from './gen-utils.js';

const dirOutputCodeStages = `${dirOutputCodeGenerated}/stages`;

export const dirTiledExports = 'tiled/exports';
const dirMaps = 'tiled/maps';
const dirTilesets = 'tiled/tilesets';

const TiledDataFlags = {
  FLIP_HORIZONTALLY:    0x80000000,
  FLIP_VERTICALLY:      0x40000000,
  FLIP_DIAGONALLY:      0x20000000,
  ROTATE_HEXAGONAL_120: 0x10000000,
  TILE_INDEX:           0x0FFFFFFF,
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
type TiledDataFlags = typeof TiledDataFlags[keyof typeof TiledDataFlags];

type TiledDatum = {
  dataRaw: string,
  flipDiag: boolean,
  flipHorz: boolean,
  flipVert: boolean,
  rotHex120: boolean,
  tileIndex: number,
}

type ExtractedTiledLayer = Omit<TiledLayer, 'data'> & {
  data: TiledDatum[],
};
type ExtractedTiledMapData = Omit<TiledMapData, 'layers'> & {
  layers: ExtractedTiledLayer[],
};



type TiledProperty = {
  name: string, // Name of the property
  type: string, // Type of the property (string (default), int, float, bool, color, file, object or class (since 0.16, with color and file added in 0.17, object added in 1.4 and class added in 1.8))
  propertytype: string, // Name of the custom property type, when applicable (since 1.8)
  value: any, // Value of the property
}

type TiledChunk = {
  data: string | number[], // Array of unsigned int (GIDs) or base64-encoded data
  height: number, // Height in tiles
  width: number, // Width in tiles
  x: number, // X coordinate in tiles
  y: number, // Y coordinate in tiles
}

type TiledObject = {
  ellipse: boolean, // Used to mark an object as an ellipse
  gid: number, // Global tile ID, only if object represents a tile
  height: number, // Height in pixels.
  id: number, // Incremental ID, unique across all objects
  name: string, // String assigned to name field in editor
  point: boolean, // Used to mark an object as a point
  polygon: Vec2[], // Array of Points, in case the object is a polygon
  polyline: Vec2[], // Array of Points, in case the object is a polyline
  properties: TiledProperty[], // Array of Properties
  rotation: number, // Angle in degrees clockwise
  template: string, // Reference to a template file, in case object is a template instance
  text: Text, // Only used for text objects
  type: string, // The class of the object (was saved as class in 1.9, optional)
  visible: boolean, // Whether object is shown in editor.
  width: number, // Width in pixels.
  x: number, // X coordinate in pixels
  y: number, // Y coordinate in pixels
}

type TiledLayer = {
  chunks?: TiledChunk[], // Array of chunks (optional). tilelayer only.
  class: string, // The class of the layer (since 1.9, optional)
  compression: string, // zlib, gzip, zstd (since 1.3) or empty (default). tilelayer only.
  data: string | number[], // Array of unsigned int (GIDs) or base64-encoded data. tilelayer only.
  draworder: string, // topdown (default) or index. objectgroup only.
  encoding: string, // csv (default) or base64. tilelayer only.
  height: number, // Row count. Same as map height for fixed-size maps. tilelayer only.
  id: number, // Incremental ID - unique across all layers
  image: string, // Image used by this layer. imagelayer only.
  imageheight: number, // Height of the image used by this layer. imagelayer only. (since 1.11.1)
  imagewidth: number, // Width of the image used by this layer. imagelayer only. (since 1.11.1)
  layers?: TiledLayer[], // Array of layers. group only.
  locked: boolean, // Whether layer is locked in the editor (default: false). (since 1.8.2)
  name: string, // Name assigned to this layer
  objects?: TiledObject[], // Array of objects. objectgroup only.
  offsetx: number, // Horizontal layer offset in pixels (default: 0)
  offsety: number, // Vertical layer offset in pixels (default: 0)
  opacity: number, // Value between 0 and 1
  parallaxx: number, // Horizontal parallax factor for this layer (default: 1). (since 1.5)
  parallaxy: number, // Vertical parallax factor for this layer (default: 1). (since 1.5)
  properties: TiledProperty[], // Array of Properties
  repeatx: boolean, // Whether the image drawn by this layer is repeated along the X axis. imagelayer only. (since 1.8)
  repeaty: boolean, // Whether the image drawn by this layer is repeated along the Y axis. imagelayer only. (since 1.8)
  startx: number, // X coordinate where layer content starts (for infinite maps)
  starty: number, // Y coordinate where layer content starts (for infinite maps)
  tintcolor: string, // Hex-formatted tint color (#RRGGBB or #AARRGGBB) that is multiplied with any graphics drawn by this layer or any child layers (optional).
  transparentcolor: string, // Hex-formatted color (#RRGGBB) (optional). imagelayer only.
  type: string, // tilelayer, objectgroup, imagelayer or group
  visible: boolean, // Whether layer is shown or hidden in editor
  width: number, // Column count. Same as map width for fixed-size maps. tilelayer only.
  x: number, // Horizontal layer offset in tiles. Always 0.
  y: number, // Vertical layer offset in tiles. Always 0.
}

type TiledGrid = {
  height: number, // Cell height of tile grid
  orientation: string, // orthogonal (default) or isometric
  width: number, // Cell width of tile grid
}

type TiledTerrain = {
  na: string, // Name of terrain
  properties: TiledProperty[], // Array of Properties
  tile: number, // Local ID of tile representing terrain
}

type TiledFrame = {
  duration: number, // Frame duration in milliseconds
  tileid: number, // Local tile ID representing this frame
}

type TiledTile = {
  animation: TiledFrame[], // Array of Frames
  id: number, // Local ID of the tile
  image: string, // Image representing this tile (optional, used for image collection tilesets)
  imageheight: number, // Height of the tile image in pixels
  imagewidth: number, // Width of the tile image in pixels
  x: number, // The X position of the sub-rectangle representing this tile (default: 0)
  y: number, // The Y position of the sub-rectangle representing this tile (default: 0)
  width: number, // The width of the sub-rectangle representing this tile (defaults to the image width)
  height: number, // The height of the sub-rectangle representing this tile (defaults to the image height)
  objectgroup: TiledLayer, // Layer with type objectgroup, when collision shapes are specified (optional)
  probability: number, // Percentage chance this tile is chosen when competing with others in the editor (optional)
  properties: TiledProperty[], // Array of Properties
  terrain?: number[], // Index of terrain for each corner of tile (optional, replaced by Wang sets since 1.5)
  type: string, // The class of the tile (was saved as class in 1.9, optional)
}

type TiledTransformations = {
  hflip: boolean, // Tiles can be flipped horizontally
  vflip: boolean, // Tiles can be flipped vertically
  rotate: boolean, // Tiles can be rotated in 90-degree increments
  preferuntransformed: boolean, // Whether untransformed tiles remain preferred, otherwise transformed tiles are used to produce more variations
}

type TiledWangColor = {
  class: string, // The class of the Wang color (since 1.9, optional)
  color: string, // Hex-formatted color (#RRGGBB or #AARRGGBB)
  name: string, // Name of the Wang color
  probability: number, // Probability used when randomizing
  properties: TiledProperty[], // Array of Properties (since 1.5)
  tile: number, // Local ID of tile representing the Wang color
}

type TiledWangTile = {
  tileid: number, // Local ID of tile
  wangid: number[], // Array of Wang color indexes (uchar[8])
}

type TiledWangSet = {
  class: string, // The class of the Wang set (since 1.9, optional)
  colors: TiledWangColor[], // Array of Wang colors (since 1.5)
  name: string, // Name of the Wang set
  properties: TiledProperty[], // Array of Properties
  tile: number, // Local ID of tile representing the Wang set
  type: string, // corner, edge or mixed (since 1.5)
  wangtiles: TiledWangTile[], // Array of Wang tiles
}

type TiledTileSet = {
  backgroundcolor: string, // Hex-formatted color (#RRGGBB or #AARRGGBB) (optional)
  class: string, // The class of the tileset (since 1.9, optional)
  columns: number, // The number of tile columns in the tileset
  fillmode: string, // The fill mode to use when rendering tiles from this tileset (stretch (default) or preserve-aspect-fit) (since 1.9)
  firstgid: number, // GID corresponding to the first tile in the set
  grid?: TiledGrid, // (optional)
  image: string, // Image used for tiles in this set
  imageheight: number, // Height of source image in pixels
  imagewidth: number, // Width of source image in pixels
  margin: number, // Buffer between image edge and first tile (pixels)
  name: string, // Name given to this tileset
  objectalignment: string, // Alignment to use for tile objects (unspecified (default), topleft, top, topright, left, center, right, bottomleft, bottom or bottomright) (since 1.4)
  properties: TiledProperty[], // Array of Properties
  source: string, // The external file that contains this tilesets data
  spacing: number, // Spacing between adjacent tiles in image (pixels)
  terrains?: TiledTerrain[], // Array of Terrains (optional)
  tilecount: number, // The number of tiles in this tileset
  tiledversion: string, // The Tiled version used to save the file
  tileheight: number, // Maximum height of tiles in this set
  tileoffset?: Vec2, // (optional)
  tilerendersize: string, // The size to use when rendering tiles from this tileset on a tile layer (tile (default) or grid) (since 1.9)
  tiles: TiledTile[], // Array of Tiles (optional)
  tilewidth: number, // Maximum width of tiles in this set
  transformations?: TiledTransformations, // Allowed transformations (optional)
  transparentcolor: string, // Hex-formatted color (#RRGGBB) (optional)
  type: string, // tileset (for tileset files, since 1.0)
  version: string, // The JSON format version (previously a number, saved as string since 1.6)
  wangsets: TiledWangSet[], // Array of Wang sets (since 1.1.5)
}

type TiledMapData = {
  backgroundcolor: string, // Hex-formatted color (#RRGGBB or #AARRGGBB) (optional)
  class: string, // The class of the map (since 1.9, optional)
  compressionlevel: number, // The compression level to use for tile layer data (defaults to -1, which means to use the algorithm default)
  height: number, // Number of tile rows
  hexsidelength: number, // Length of the side of a hex tile in pixels (hexagonal maps only)
  infinite: boolean, // Whether the map has infinite dimensions
  layers: TiledLayer[], // Array of Layers
  nextlayerid: number, // Auto-increments for each layer
  nextobjectid: number, // Auto-increments for each placed object
  orientation: string, // orthogonal, isometric, staggered or hexagonal
  parallaxoriginx: number, // X coordinate of the parallax origin in pixels (since 1.8, default: 0)
  parallaxoriginy: number, // Y coordinate of the parallax origin in pixels (since 1.8, default: 0)
  properties: TiledProperty[], // Array of Properties
  renderorder: string, // right-down (the default), right-up, left-down or left-up (currently only supported for orthogonal maps)
  staggeraxis: string, // x or y (staggered / hexagonal maps only)
  staggerindex: string, // odd or even (staggered / hexagonal maps only)
  tiledversion: string, // The Tiled version used to save the file
  tileheight: number, // Map grid height
  tilesets: TiledTileSet[], // Array of Tilesets
  tilewidth: number, // Map grid width
  type: string, // map (since 1.0)
  version: string, // The JSON format version (previously a number, saved as string since 1.6)
  width: number, // Number of tile columns
  name: string, // CUSTOM; added to differentiate maps
}

const reformatTags = (tagString = '') => {
  const list = tagString
    .split(',')
    .map(x => `'${x.trim().toLowerCase()}'`)
    .join(', ')
  ;
  return `[${list}]`;
};

const offset = new Vector2();

export const genStages = async () => {
  regenDir(dirOutputCodeStages);

  const mapNames = fs.readdirSync(dirMaps).filter(x => x.includes('.tmx'));
  console.log('[gen-stages] exporting tiled maps...');
  await Promise.all(
    mapNames.map(mapName => new Promise((resolve, reject) => {
      const exportName = mapName.replace('.tmx', '.json');
      exec(
        `"C:/Program Files/Tiled/tiled.exe" --export-map json ${dirMaps}/${mapName} ${dirTiledExports}/${exportName} --embed-tilesets`,
        (error, stdout, stderr) => {
          if (error) {
            console.error(`ERROR: [gen-stages] '${mapName}' error:`, error.message);
            reject(error.message);
            return;
          }
          if (stderr) {
            console.error(`ERROR: [gen-stages] '${mapName}' stderr:`, stderr);
            reject(stderr);
            return;
          }
          console.log(`[gen-stages] '${mapName}' exported to '${exportName}'`, stdout);
          resolve(stdout);
        }
      );
    }))
  );

  const exportNames = fs.readdirSync(dirTiledExports);

  console.log('[gen-stages] extracting data from tiled exports...');
  const tiledMaps = exportNames.map(exportName => {
    console.log(`[gen-stages] reading tiled export '${exportName}'...`);
    const json = fs.readFileSync(`${dirTiledExports}/${exportName}`, 'utf8');
    const resultRaw: TiledMapData = JSON.parse(json);
    
    // @ts-ignore
    const resultExtracted = <ExtractedTiledMapData>resultRaw;
    resultExtracted.layers = resultRaw.layers.map(layerRaw => {
      const {
        type,
      } = layerRaw;
      let data: TiledDatum[] = [];
      if (type === 'tilelayer') {
        data = (<number[]>layerRaw.data).map(datum => <TiledDatum>{
          dataRaw: decToBin(datum),
          flipDiag: (datum & TiledDataFlags.FLIP_DIAGONALLY) !== 0,
          flipHorz: (datum & TiledDataFlags.FLIP_HORIZONTALLY) !== 0,
          flipVert: (datum & TiledDataFlags.FLIP_VERTICALLY) !== 0,
          rotHex120: (datum & TiledDataFlags.ROTATE_HEXAGONAL_120) !== 0,
          tileIndex: (datum & TiledDataFlags.TILE_INDEX) - 1,
        });
      }

      // @ts-ignore
      const layerExtracted = <ExtractedTiledLayer>layerRaw;
      layerExtracted.data = data;

      return layerExtracted;
    });
    resultExtracted.name = camelCase(exportName.replace('.json', '')) ;
    return resultExtracted;
  });

  tiledMaps.forEach(async tiledMap => {
    const tileSets = tiledMap.tilesets.sort((a, b) => a.firstgid - b.firstgid);

    console.log(`[gen-stages] extracting tilesets for tilemap '${tiledMap.name}'...`);
    let images: NamedImage[] = [];
    for(let tileSet of tileSets) {
      const {
        image: imageName,
        name: setName,
        columns,
        tilecount,
        tilewidth,
        tileheight,
        margin,
        spacing,
      } = tileSet;

      const setImage = await loadImage(`${dirTiledExports}/${imageName}`);

      for (let index = 0; index < tilecount; ++index) {
        const row = Math.floor(index / columns);
        const col = index % columns;

        const x = margin + col * (tilewidth + spacing);
        const y = margin + row * (tileheight + spacing);

        const canvas = createCanvas(tilewidth, tileheight);
        const context = canvas.getContext('2d');
    
        context.drawImage(
          setImage,
          x,
          y,
          tilewidth,
          tileheight,
          0,
          0,
          tilewidth,
          tileheight,
        );

        const tileImage = <NamedImage>new Image();
        tileImage.src = canvas.toDataURL('image/png');
        tileImage.name = `${setName}-${index}.png`;

        images.push(tileImage);
      }
    }

    // Identify the tile indices we're actualy using
    const tiledIndices = uniq(flatMap(
      tiledMap.layers.filter(x => x.type === 'tilelayer'),
      layer => layer.data.map(x => x.tileIndex)
    ))
    .sort((a, b) => a - b);

    // Discard the images we're not using in any of the layers
    images = images.filter((x, index) => tiledIndices.includes(index));

    // Remap the tileIndex references to account for the discarded images
    const tiledIndexRemap: NDict<number> = {};
    for (let index = 0; index < tiledIndices.length; ++index) {
      const tiledIndex = tiledIndices[index];
      tiledIndexRemap[tiledIndex] = tiledIndex - (tiledIndex - index);
    }
    tiledMap.layers.forEach(layer => {
      layer.data.forEach(x => x.tileIndex = tiledIndexRemap[x.tileIndex]);
    });
    
    const atlasMetadata = await genAtlasLayer(tiledMap.name, images);
    console.log(`[gen-stages] atlas gen complete for tilemap '${tiledMap.name}'`);

    const codeClassName = camelCase(`Stage-${tiledMap.name}`);

    const [
      xDirName,
      yDirName,
    ] = tiledMap.renderorder.split('-');

    const xDir = xDirName === 'right' ? 1 : -1;
    const yDir = yDirName === 'up' ? 1 : -1;

    const stageCode = /* ts */`
/// DO NOT EDIT
///
/// THIS FILE IS GENERATED BY:
/// gen-scripts/gen-stages.ts: genStages()
///
/// TO UPDATE, RUN:
/// npm run gen

import { StageObjType, StageRecycler } from 'src/common/game/stage';

export const ${codeClassName} = new StageRecycler(
  '${codeClassName}',
  [${tiledMap.layers.map(layer => {

    let data: string = '';
    if (layer.type === 'tilelayer') {
      data = layer.data.map((datum, index) => {
        const {
          naturalWidth: width,
          naturalHeight: height,
        } = images[datum.tileIndex];
        const hw = width * 0.5;
        const hh = height * 0.5;
        const x = (hw + (index % layer.width) * width) * xDir;
        const y = (hh + Math.floor(index / layer.width) * height) * yDir;

        const spriteName = atlasMetadata.spriteNames[datum.tileIndex];

        const scale: Vec2 = { x: 1, y: 1 };
        let angleInterp: number = 0;

        if (datum.flipHorz) {
          scale.x *= -1;
        }
        if (datum.flipVert) {
          scale.y *= -1;
        }
        if (datum.flipDiag) {
          scale.x *= -1;
          angleInterp = -0.25;
        }

        return /* ts */`
        {
          type: StageObjType.SPRITE,
          tags: [],
          points: [
            { x: ${x}, y: ${y} },
            { x: ${hw}, y: ${hh} },
          ],
          angleInterp: ${angleInterp},
          scale: { x: ${scale.x}, y: ${scale.y} },
          name: '${spriteName}',
        },`;
      }).join('');
    }
    else
    if (layer.type === 'objectgroup') {
      data = (<TiledObject[]>layer.objects).map((obj, index) => {
        let {
          name,
          type,
          ellipse,
          point,
          polyline,
          polygon,
          x,
          y,
          width,
          height,
          rotation,
        } = obj;

        const scale: Vec2 = { x: 1, y: 1 };
        const angleInterp: number = (360 - rotation) / 360;

        const hw = width * 0.5;
        const hh = height * 0.5;

        offset.set(hw, hh);
        offset.rotateAround(ORIGIN_2, TAU * -angleInterp);

        x = (x + offset.x) * xDir;
        y = (y + offset.y) * yDir;

        let objType: string = '';
        const points: Vec2[] = [];
        if (ellipse) {
          objType = 'ELLIPSE';
          points.push({ x, y });
          points.push({ x: hw, y: hh });
        }
        else
        if (point) {
          objType = 'POINT';
          points.push({ x, y });
        }
        else
        if (polyline?.length) {
          objType = 'POLYLINE';
          points.push(...polyline);
        }
        else
        if (polygon?.length) {
          objType = 'POLYGON';
          points.push(...polygon);
        }
        else {
          objType = 'RECT';
          points.push({ x, y });
          points.push({ x: hw, y: hh });
        }


        return /* ts */`
        {
          type: StageObjType.${objType},
          tags: ${reformatTags(type)},
          points: [${points.map(p => `
            { x: ${p.x}, y: ${p.y} },`).join('')}
          ],
          angleInterp: ${angleInterp},
          scale: { x: ${scale.x}, y: ${scale.y} },
          name: '${name}',
        },`;
      }).join('');
    }

    return /* ts */`
    {
      tags: ${reformatTags(layer.class)},
      data: [${data}
      ],
    },
`;
  }).join('')}
  ],
);
`;

    const fileStageCode = `${dirOutputCodeStages}/${codeClassName}.ts`;
    fs.writeFileSync(fileStageCode, stageCode, { flush: true });
    console.log(`[gen-stages] code gen complete for stage '${codeClassName}'`);
  });
}
