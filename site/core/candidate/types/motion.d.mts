import type {Theme, ThemeMotion} from './config.mjs';
export function transitionTheme(scope: HTMLElement, theme: Theme, options?: {mode?: ThemeMotion; origin?: Element}): Promise<void>;
