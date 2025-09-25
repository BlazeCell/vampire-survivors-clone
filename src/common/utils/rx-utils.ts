import { Observable, take } from 'rxjs';

export const getRxValue = async <T = any>($: Observable<T>) => {
  return new Promise<T>(resolve => {
    $.pipe(
      take(1),
    ).subscribe(val => resolve(val))
  });
}