import { Dictionary, NumericDictionary } from 'lodash';

export type Dict<T> = Expand<Dictionary<T>>;
export type NDict<T> = Expand<NumericDictionary<T>>;

// Primitive types (+ Date) are themselves. Or maybe undefined.
export type DeepPartial<T> = T extends string | number | bigint | boolean | null | undefined | symbol | Date
  ? T | undefined
  // Arrays, Sets and Maps and their readonly counterparts have their items made
  // deeply partial, but their own instances are left untouched
  : T extends Array<infer ArrayType>
  ? Array<DeepPartial<ArrayType>>
  : T extends ReadonlyArray<infer ArrayType>
  ? ReadonlyArray<ArrayType>
  : T extends Set<infer SetType>
  ? Set<DeepPartial<SetType>>
  : T extends ReadonlySet<infer SetType>
  ? ReadonlySet<SetType>
  : T extends Map<infer KeyType, infer ValueType>
  ? Map<DeepPartial<KeyType>, DeepPartial<ValueType>>
  : T extends ReadonlyMap<infer KeyType, infer ValueType>
  ? ReadonlyMap<DeepPartial<KeyType>, DeepPartial<ValueType>>
  // ...and finally, all other objects.
  : {
    [K in keyof T]?: DeepPartial<T[K]>;
  };

export type Expand<T> = T extends (...args: infer A) => infer R
  ? (...args: Expand<A>) => Expand<R>
  : T extends infer O
  ? { [K in keyof O]: O[K] }
  : never;

export type ExpandDeep<T> = T extends (...args: infer A) => infer R
  ? (...args: ExpandDeep<A>) => ExpandDeep<R>
  : T extends object
  ? T extends infer O
    ? { [K in keyof O]: ExpandDeep<O[K]> }
    : never
  : T;

export type Split<T> = Dict<T> | T;
export const getSplit = <T>(prop: string, val: Split<T>): T => {
  return typeof val === 'object' && prop in val ? val[prop] : val as T;
}

export type Head<T extends any[]> = T extends [any, ...any[]] ? T[0] : never;
export type Tail<T extends any[]> = ((...t: T) => any) extends ((_: any, ...tail: infer U) => any) ? U : [];