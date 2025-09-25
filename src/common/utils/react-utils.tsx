import { Ref } from 'react';

export const multiRef = <E = Element>(...refs: Ref<E>[]) => (elem: E) => {
  refs.forEach(ref => {
    if (typeof ref === 'function') {
      ref(elem);
    }
    else
    if (ref) {
      // @ts-ignore
      ref.current = elem;
    }
  });
}