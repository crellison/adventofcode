export const arr_eq = (arr1: unknown[], arr2: unknown[]): boolean => {
  return arr1.length === arr2.length && arr1.every((val, i) => val === arr2[i])
}
