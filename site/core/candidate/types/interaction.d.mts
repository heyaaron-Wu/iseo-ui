export interface IndicatorHandle { refresh(): boolean; dispose(): void }
export interface NavigationAnimation { finished: Promise<void>; cancel(): void }
export function mountIndicator(root: HTMLElement): IndicatorHandle;
export function mountTabIndicator(root: HTMLElement): IndicatorHandle;
export function animateNavigation(view: HTMLElement, direction?: 'forward' | 'back'): NavigationAnimation;
