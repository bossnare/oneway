declare module 'colorthief' {
  export default class ColorThief {
    getColor(image: any): number[];
    getPalette(image: any, number: number): number[][];
  }
}
