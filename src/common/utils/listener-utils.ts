import { flatten } from 'lodash-es';
import { Dict } from 'src/common/utils/ts-utils';

type Handler = {
  callback: EventListenerOrEventListenerObject,
  options?: boolean | EventListenerOptions,
};

type ElementWithHandlers = Element & {
  __listener_allHandlers?: Dict<Handler[]>,
};

export const addListener = (
  elem: ElementWithHandlers,
  type: string,
  callback: EventListenerOrEventListenerObject,
  options?: boolean | AddEventListenerOptions,
) => {
  !elem.__listener_allHandlers && (elem.__listener_allHandlers = {});
  const allHandlers = elem.__listener_allHandlers;

  !allHandlers[type] && (allHandlers[type] = []);
  allHandlers[type].push({callback, options});

  elem.addEventListener(type, callback, options);
}

export const removeListener = (
  elem: ElementWithHandlers,
  type: string,
  callback: EventListenerOrEventListenerObject,
  options?: boolean | EventListenerOptions,
) => {
  const allHandlers = elem.__listener_allHandlers;
  const typeHandlers = allHandlers?.[type];
  if (typeHandlers) {
    const getIndex = () => typeHandlers.findIndex(x => x.callback === callback);
    let index = getIndex();
    while (index > -1) {
      typeHandlers.splice(index, 1);
      index = getIndex();
    }
    if (!typeHandlers.length) {
      delete allHandlers[type];
    }
  }
  elem.removeEventListener(type, callback, options);
}

export const removeAllListeners = (
  elem: ElementWithHandlers,
  type?: string,
  options?: boolean | EventListenerOptions,
) => {
  const allHandlers = elem.__listener_allHandlers;
  if (allHandlers) {
    const removeTypeListeners = (type: string) => {
      const typeHandlers = allHandlers[type] || [];
      typeHandlers.forEach(({ callback }) => 
        elem.removeEventListener(type, callback, options)
      );
      delete allHandlers[type];
    }
  
    // Remove all listeners of the given type
    if (type) {
      removeTypeListeners(type);
    }
    // Remove all listeners
    else {
      Object.keys(allHandlers).forEach(type => removeTypeListeners(type));
    }
  }
}

export const getListeners = (
  elem: ElementWithHandlers,
  type?: string,
) => {
  if (type) {
    return elem.__listener_allHandlers?.[type];
  }
  else {
    const handlers = elem.__listener_allHandlers || {};
    return flatten(Object.values(handlers));
  }
}

export const hasListeners = (
  elem: ElementWithHandlers,
  type?: string,
) => {
  return !!getListeners(elem, type)?.length;
}