export interface DialogHandle {
  open(trigger?: HTMLElement | SVGElement | null): boolean;
  close(value?: string): boolean;
  settleMotion(): void; dispose(): void;
}
export interface PopoverHandle {
  open(last?: boolean): boolean;
  close(options?: {restore?: boolean}): boolean;
  settleMotion(): void; dispose(): void;
}
export function mountDialog(dialog: HTMLDialogElement, options?: {motion?: boolean}): DialogHandle;
export function mountPopover(trigger: HTMLButtonElement, panel: HTMLElement, options?: {menu?: boolean; forceFallback?: boolean; motion?: boolean}): PopoverHandle;
export function mountTooltip(trigger: HTMLElement, tip: HTMLElement): {dispose(): void};
