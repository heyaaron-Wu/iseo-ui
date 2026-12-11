type Point = { label: string; value: number };
export interface Series { label: string; unit?: string; points: readonly Point[]; }
export interface SeriesModel {
  readonly label: string;
  readonly unit: string;
  readonly points: readonly Readonly<Point>[];
  readonly min: number;
  readonly max: number;
}
export type ChartKind = 'bar' | 'line';
export declare function createSeries(input: Series): SeriesModel;
export declare function mountSeriesChart(output: HTMLElement, input: Series, options?: { locale?: string; kind?: ChartKind }): {
  readonly kind: ChartKind;
  update(input: Series): void;
  setKind(kind: ChartKind): void;
  dispose(): void;
};
