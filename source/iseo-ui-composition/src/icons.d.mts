export type IconName =
  'arrow' | 'chart' | 'check' | 'chevron' | 'chevronRight' | 'close' |
  'document' | 'folder' | 'grid' | 'info' | 'list' | 'menu' | 'minus' |
  'monitor' | 'moon' | 'panel' | 'plus' | 'search' | 'settings' | 'sun';
export declare const iconNames: readonly IconName[];
/** Returns an SVG node; supply a label for a meaningful standalone icon. */
export declare function createIcon(
  doc: Document,
  name: IconName,
  options?: { label?: string; size?: number; strokeWidth?: number }
): SVGSVGElement;
