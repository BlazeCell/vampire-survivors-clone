import { regenDir, dirOutputSpriteSheets, dirOutputCodeGenerated, touchFile } from './gen-utils.js';
import { genCustomAtlases } from './gen-custom-atlases.js';
import { dirTiledExports, genStages } from './gen-stages.js';
import fs from 'fs';
import { debounce } from 'lodash-es';

let running = false;
let rerun = false;

export const main = async () => {
  if (running) {
    rerun = true;
    return;
  }

  running = true;

  regenDir(dirOutputSpriteSheets);
  regenDir(dirTiledExports);
  regenDir(dirOutputCodeGenerated);

  await genCustomAtlases();
  await genStages();

  running = false;

  if (rerun) {
    rerun = false;
    main();
  }
}

// If flagged, watch for change in tiled maps
if (process.argv.includes('-w')) {
  fs.watch(
    'tiled/maps',
    { recursive: true },
    debounce((event, filename) => {
      main();

      // Hacky trigger for webpack dev server live reload.
      //   WDS doesn't respond to file changes until recompile is complete for some reason.
      touchFile('src/data/generated/sprite-atlas.ts', () => console.log('==== src/data/generated/sprite-atlas.ts touched'));
    }, 500),
  );
}
else {
  main();
}