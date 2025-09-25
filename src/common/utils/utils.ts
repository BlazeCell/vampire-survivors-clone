import { cloneDeep, isArray, isEqual, merge, union } from 'lodash-es';

export const hasValue = (val: any) => {
  return val !== undefined && val !== null;
}

export const assignProps = (dest: any, src: any) => {
  for (let key in src) {
    dest[key] = cloneDeep(src[key]);
  }
}

export const diffProps = <T = any>(dest: T, src: T) => {
  let delta = <T>{};

  for (let key in src) {
    if (!isEqual(dest[key], src[key])) {
      delta[key] = src[key];
    }
  }

  return delta;
}

export const decToBin = (val: number) => {
  return (val >>> 0).toString(2);
}

export const delayFor = async (timeout: number) => {
  return new Promise<void>(resolve => {
    setTimeout(resolve, timeout);
  });
}

export const delayUntil = async (filter: () => boolean, interval: 10) => {
  return new Promise<void>(resolve => {
    const refInterval = setInterval(() => {
      if (filter()) {
        clearInterval(refInterval);
        resolve();
      }
    }, interval);
  });
}

// Creates an array of N items that is populated by the map function.
export const nmap = <T = any>(count: number, map: (index: number) => T) => {
  const results: T[] = []; 
  for (let index = 0; index < count; ++index) {
    results.push(map(index));
  }
  return results;
}

export const deepMerge = <T = any>(target: T, source: T): T => {
  const keysTarget = Object.keys(target);
  const keysSource = Object.keys(source);
  const keysSame = union(keysTarget, keysSource);
  const keysDiffTarget = keysTarget.filter(x => !keysSame.includes(x));
  const keysDiffSource = keysSource.filter(x => !keysSame.includes(x));

  const result = <T>{};
  keysDiffTarget.forEach(key => {
    result[key] = target[key];
  });
  keysDiffSource.forEach(key => {
    result[key] = source[key];
  });
  keysSame.forEach(key => {
    const valTarget = target[key];
    const valSource = source[key];
    if (isArray(valSource) && isArray(valTarget)) {
      result[key] = [...valTarget, ...valSource];
    }
    else
    if (valSource instanceof Object && valTarget instanceof Object) {
      result[key] = deepMerge(valTarget, valSource);
    }
    else {
      result[key] = valSource ?? valTarget;
    }
  });

  return result;
}
