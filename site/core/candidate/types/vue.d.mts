/** Structural subset of Vue 3; no dependency on framework types. */
export interface IseoRef<T> { value: T }
export interface VueHost {
  shallowRef(value: null): IseoRef<unknown>;
  onMounted(callback: () => void): void;
  onBeforeUnmount(callback: () => void): void;
}
export interface Disposable { dispose(): void }
export interface VueBindings {
  useIseoMount<T extends Disposable, E extends HTMLElement = HTMLElement>(factory: (target: E) => T): {target: IseoRef<E | null>; api: IseoRef<T | null>};
}
export function createVueBindings(vue: VueHost): VueBindings;
