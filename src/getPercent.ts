export const getPercent = (obj: Record<string, number>) => {
  // get all values of obj
  const values: string[] | number[] = Object.values(obj);
  const totalVal: number = values.reduce(
    (a: number, b: number): number => a + b
  ); // sum all values

  const entries: [string, number][] = Object.entries(obj);
  // return array with values percent
  const per = entries.map(([key, val]) => {
    const percent: string = ((val / totalVal) * 100).toFixed(2) + '%';
    return [key, percent];
  });
  // this entries
  return per;
};
