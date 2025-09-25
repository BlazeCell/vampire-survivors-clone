import { useEffect } from 'react'

const listener = event => event.stopPropagation();

export const addStopPropagation = (elem: Element, ...eventTypes: string[]) => {
  eventTypes.forEach(eventType => {
    elem?.addEventListener(eventType, listener);
  });
}
export const addStopProp = addStopPropagation;

export const removeStopPropagation = (elem: Element, ...eventTypes: string[]) => {
  eventTypes.forEach(eventType => {
    elem?.removeEventListener(eventType, listener);
  });
}
export const removeStopProp = removeStopPropagation;

export const useStopPropagation = (elem: Element, ...eventTypes: string[]) => {
  useEffect(() => {
    addStopProp(elem, ...eventTypes);

    return () => {
      removeStopProp(elem, ...eventTypes);
    }
  }, [elem, eventTypes]);
}

export const useStopProp = useStopPropagation;