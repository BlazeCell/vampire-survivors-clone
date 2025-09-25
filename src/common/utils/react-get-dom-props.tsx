import 'reflect-metadata';
import { FC, ReactElement, cloneElement, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom/client';

export const getDomProps = async (node: ReactElement, desiredProps: string[]) => {
  return new Promise<Partial<HTMLElement>>(resolve => {
    const domHidden = document.getElementById('hidden');
    const domRoot = document.createElement('div');
    domHidden.append(domRoot);
    const root = ReactDOM.createRoot(domRoot);
  
    const reportProps = (elem: HTMLElement) => {
      const results: Partial<HTMLElement> = {};
      desiredProps.forEach(prop => results[prop] = elem[prop]);
      setTimeout(() => {
        root.unmount();
        domHidden.removeChild(domRoot);
        resolve(results);
      });
    };
  
    const TempNode: FC = () => {
      const ref = useRef<HTMLElement>(null);
  
      useEffect(() => {
        if (ref.current) {
          reportProps(ref.current);
        }
      })
  
      return cloneElement(node, {
        ref,
      } as any)
    };
  
    root.render(<TempNode />);
  })
};

export const getDomProp = async <T = any>(node: ReactElement, desiredProp: string) => {
  const props = await getDomProps(node, [desiredProp]);
  return Object.values(props)?.[0] as T;
};