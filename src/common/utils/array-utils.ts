export const swapRemoveAt = <T>(arr: T[], index: number): void => {
  if (index > -1) {
    if (index < arr.length - 1) {
      arr[index] = arr.pop();
    }
    else {
      arr.pop();
    }
  }
}

export const swapRemoveAtAndGetOld = <T>(arr: T[], index: number): T => {
  if (index > -1) {
    const val = arr[index];
    if (index < arr.length - 1) {
      arr[index] = arr.pop();
    }
    else {
      arr.pop();
    }
    return val;
  }
  else {
    return null;
  }
}

export const swapRemoveAtAndGetNew = <T>(arr: T[], index: number): T => {
  if (index > -1) {
    const val = arr.pop();
    if (index < arr.length) {
      arr[index] = val;
    }
    return val;
  }
  else {
    return null;
  }
}

export const swapRemove = <T>(arr: T[], val: T): boolean => {
  const index = arr.indexOf(val);
  if (index > -1) {
    if (index < arr.length - 1) {
      arr[index] = arr.pop();
    }
    else {
      arr.pop();
    }
    return true;
  }
  else {
    return false;
  }
}