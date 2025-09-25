import { PrefabRecycler } from 'src/common/data-structures/prefab-recycler';
import { Dict } from 'src/common/utils/ts-utils';
import { recyclerProxyTest } from 'src/data/prefabs/prefab-test';

export const StageTags = {
  // Flags object as not rendering to screen; allows for invisible collisions and such
  INVISIBLE: 'invisible',
   // Flags object as a collder and will use the dimensions of the object as the collider bounds; 
   //   sprites, tiles, rects and ellipses (as circles) are currently supported
  COLLIDER: 'collider',
  // Flags that the object is a proxy for a prefab. The prefab is specified in the following format 
  //   'proxy:prefabKey'. Prefab keys are defined beloow in the 'proxyMap' dictionary.
  //   This tag invalidates all tags that don't include 'proxy' in their name.
  PROXY: 'proxy:',
  // // Specifies the alignment of the proxy object with the spawn point of the prefab. Format is 
  // //   'proxy-align:0:0' where the numbers range from -1 to 1 and respresent X and Y in order. 
  // //   '-1' denotes left or bottom alignment. '1' denots right or top alignment. '0' is center alignment.
  // //   If this tag is unspecified, alignment defaults to center alignment. This tag does nothing 
  // //   without the 'proxy:' tag.
  // PROXY_ALIGN: 'proxy-align:',
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
type StageTags = typeof StageTags[keyof typeof StageTags];


type Proxy = {
  prefab: PrefabRecycler,
  x?: number,
  y?: number,
}

export const proxyMap: Dict<Proxy> = {
  ['test']: {
    prefab: recyclerProxyTest,
  }
}