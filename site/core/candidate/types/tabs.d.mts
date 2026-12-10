export interface TabsHandle { select(id: string): boolean; dispose(): void }
export function mountTabs(root: HTMLElement): TabsHandle;
