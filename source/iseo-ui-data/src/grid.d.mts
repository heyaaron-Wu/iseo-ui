export type GridCell = number | string;
export interface GridColumn { id: string; label: string; kind: 'number' | 'text'; }
export interface GridRow { id: string; cells: Readonly<Record<string, GridCell>>; }
export interface GridSnapshot {
  readonly rows: readonly Readonly<GridRow>[];
  readonly query: string;
  readonly sort: string | null;
  readonly direction: 'asc' | 'desc';
  readonly page: number;
  readonly pages: number;
  readonly total: number;
}
export interface GridState {
  readonly columns: readonly Readonly<GridColumn>[];
  snapshot(): GridSnapshot;
  setQuery(query: string): void;
  sortBy(columnId: string): void;
  setPage(index: number): void;
  subscribe(listener: (next: GridSnapshot) => void): () => void;
  dispose(): void;
}
export declare function createGrid(input: { columns: readonly GridColumn[]; rows: readonly GridRow[]; pageSize?: number }): GridState;
export declare function mountGrid(output: HTMLElement, state: GridState, options?: { locale?: string; caption?: string }): { dispose(): void };
