export interface Metric { id: string; label: string; digits: number; unit: string; }
export interface ComparisonRow { id: string; label: string; values: Record<string, number>; }
type ResultRow = Readonly<{ id: string; label: string; ratio: number; value: number }>;
export interface ComparisonSnapshot {
  readonly rows: readonly ResultRow[];
  readonly maximum: number;
  readonly metric: Readonly<Metric>;
}
export interface ComparisonState {
  readonly metrics: readonly Readonly<Metric>[];
  readonly current: string;
  select(id: string): void;
  snapshot(): ComparisonSnapshot;
  subscribe(listener: (next: ComparisonSnapshot) => void): () => void;
  dispose(): void;
}
export declare function createComparison(options: { metrics: Metric[]; rows: ComparisonRow[]; initial?: string }): ComparisonState;
export declare function mountComparison(select: HTMLSelectElement, output: HTMLElement, state: ComparisonState, options?: { locale?: string }): { dispose(): void };
