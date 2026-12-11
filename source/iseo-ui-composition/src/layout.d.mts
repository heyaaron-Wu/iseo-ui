/** A JSON control value. */
export type Value = boolean | number | string;
type Named = { id: string; label: string };
export type Block =
  | { type: 'text'; text: string }
  | ({ type: 'action' } & Named)
  | { type: 'metric'; source: string; label: string; suffix?: string }
  | ({ type: 'toggle'; value: boolean } & Named)
  | ({ type: 'range'; min: number; max: number; step: number; value: number } & Named)
  | ({ type: 'select'; value: string; options: ReadonlyArray<{ label: string; value: string }> } & Named);
export interface Layout {
  schema: 1;
  title: string;
  sections: ReadonlyArray<{ title: string; blocks: ReadonlyArray<Block> }>;
}
export type Snapshot = Readonly<Record<string, Value>>;
export declare function validateLayout(input: unknown): Readonly<Layout>;
export declare function mountLayout(
  output: HTMLElement,
  input: unknown,
  options?: {
    onChange?: (id: string, value: Value, state: Snapshot) => void;
    onAction?: (id: string, state: Snapshot) => void;
  }
): Readonly<{
  snapshot(): Snapshot;
  setValue(id: string, value: Value): void;
  dispose(): void;
}>;
