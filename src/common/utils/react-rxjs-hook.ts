import { useEffect, useRef, useState } from 'react';
import { Observable } from 'rxjs';

// Generates a callback that forces a refresh by providing a 
//   different value to the react state every time it's called
const useForceRefresh = () => {
  let [count, setCount] = useState(0);

  return () => {
    // To prevent memory overruns, rollover once 
    //   we exceed the max of an unsigned short.
    count = ++count & 0xFFFF;
    setCount(count);
  };
};

export const useObservable = <T>(source$: Observable<T>): T => {
  const forceRefresh = useForceRefresh();

  const valueRef = useRef<T>(undefined);

  useEffect(() => {
    const sub = source$.subscribe(value => {
      valueRef.current = value;

      // Values are assumed to be mutable, so we 
      //   have to manually trigger a refresh
      forceRefresh();
    });

    return () => {
      sub.unsubscribe();
    }
  // We only want to trigger a remount when the `source$` changes, so we ignore the 
  //   linter complaining about `forceRefresh` not being listened to for changes
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source$]);

  return valueRef.current;
};

export const use$ = useObservable;