import { SpriteAtlas } from 'src/data/generated/sprite-atlas';

export const shaderSnippetSpriteAtlasFrames = (atlas: SpriteAtlas) => {
  const frames = Object.values(atlas.frames);
  const uvFrames = frames.map(({x, y, z, width, height}) => /* glsl */`
Frame(
  vec3(${x / atlas.width}, ${y / atlas.height}, ${z}),
  vec2(${width / atlas.width}, ${height / atlas.height}),
  vec2(${width}, ${height})
)`
  );

  return /* glsl */`
struct Frame {
  vec3 uvPos;
  vec2 uvSize;
  vec2 size;
};
  
const Frame frames[${frames.length}] = Frame[](${uvFrames.join(',')}
);`
}