export type Theme = 'light' | 'dark' | 'system';
export type Preset = 'precision' | 'soft' | 'compact';
export type ThemeMotion = 'reveal' | 'fade' | 'instant';
export type Curve = 'standard' | 'smooth' | 'linear';
export type Geometry = Partial<Record<'radius' | 'panel' | 'height' | 'space' | 'padding', number>>;
export interface MotionOptions {
  base?: number; press?: number; indicator?: number; overlay?: number; navigation?: number;
  reveal?: number; fade?: number; scale?: 1 | 0.98 | 0.95; curve?: Curve; themeMode?: ThemeMotion;
}
export interface ThemeConfig {
  schema: 2; theme?: Theme; preset?: Preset; accent?: string; fontSize?: number; geometry?: Geometry; motion?: MotionOptions;
}
export interface ResolvedThemeConfig extends ThemeConfig {
  theme: Theme; preset: Preset; geometry: Geometry; motion: MotionOptions;
}
export type ComponentOverrides = Partial<Record<'button-radius' | 'button-height' | 'input-radius' | 'input-height' | 'tabs-radius' | 'switch-width' | 'switch-height' | 'dialog-radius' | 'popover-radius' | 'overlay-width', number>>;
export function validate(input?: unknown): ResolvedThemeConfig;
export function migrateGallery(input: unknown): ResolvedThemeConfig;
export function onColor(hex: string): '#000000' | '#ffffff';
export function applyTheme(scope: HTMLElement, input?: ThemeConfig): ResolvedThemeConfig;
export function validateComponentOverrides(input?: unknown): ComponentOverrides;
export function applyComponentOverrides(scope: HTMLElement, input?: ComponentOverrides): ComponentOverrides;
