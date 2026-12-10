export interface ToastHandle { show(message: string): boolean; clear(): void; dispose(): void }
export function createToast(region: HTMLElement): ToastHandle;
