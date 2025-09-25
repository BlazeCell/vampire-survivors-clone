import { touchFile } from './gen-utils.js';

const main = () => {
  touchFile('src/data/generated/sprite-atlas.ts', () => console.log('==== src/data/generated/sprite-atlas.ts touched'));
}
main();