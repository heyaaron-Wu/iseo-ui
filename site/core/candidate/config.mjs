const themeNames = ['light', 'dark', 'system'];
const presetNames = ['precision', 'soft', 'compact'];
const themeModes = ['reveal', 'fade', 'instant'];
const curves = { standard: 'cubic-bezier(.2,0,0,1)', smooth: 'cubic-bezier(.16,1,.3,1)', linear: 'linear' };
const geometryLimits = { radius: [0, 24], panel: [0, 32], height: [32, 52], space: [4, 36], padding: [8, 36] };
const fastLimits = { press: [0, 800], indicator: [0, 800], overlay: [0, 800], navigation: [0, 800] };
const motionLimits = { base: [0, 400], ...fastLimits, reveal: [80, 800], fade: [80, 800] };
const overrideLimits = {
  'button-radius': [0, 24], 'button-height': [32, 52], 'input-radius': [0, 24], 'input-height': [32, 52],
  'tabs-radius': [0, 24], 'switch-width': [32, 64], 'switch-height': [18, 32], 'dialog-radius': [0, 32],
  'popover-radius': [0, 32], 'overlay-width': [240, 960],
};
const ownedTiming = [
  ...Object.keys(motionLimits), 'scale', 'easing', 'button-transition', 'switch-transition', 'thumb-transition',
];

function fields(value, allowed) {
  if (!value || typeof value !== 'object' || ![null, Object.prototype].includes(Object.getPrototypeOf(value))) {
    throw new Error('Invalid config object');
  }
  const entries = [];
  for (const name of Reflect.ownKeys(value)) {
    const field = Object.getOwnPropertyDescriptor(value, name);
    if (!allowed.includes(name) || !field.enumerable || !Object.hasOwn(field, 'value')) {
      throw new Error('Invalid or unknown config field');
    }
    entries.push([name, field.value]);
  }
  return Object.fromEntries(entries);
}

function integer(value, [lower, upper], label) {
  if (!Number.isInteger(value) || value < lower || value > upper) throw new Error('Invalid ' + label);
  return value;
}

function option(value, choices) {
  if (!choices.includes(value)) throw new Error('Invalid option');
  return value;
}

function color(hex) {
  if (typeof hex !== 'string' || !/^#[0-9a-f]{6}$/iu.test(hex)) throw new Error('Expected hex color');
  return hex.toLowerCase();
}

function verifyMotion(input) {
  const motion = fields(input, [...Object.keys(motionLimits), 'scale', 'curve', 'themeMode']);
  return Object.fromEntries(Object.entries(motion).map(([key, value]) => {
    if (key === 'scale') return [key, option(value, [1, 0.98, 0.95])];
    if (key === 'curve') return [key, option(value, Object.keys(curves))];
    if (key === 'themeMode') return [key, option(value, themeModes)];
    return [key, integer(value, motionLimits[key], key)];
  }));
}

function checkGeometry(input) {
  return Object.fromEntries(Object.entries(fields(input, Object.keys(geometryLimits)))
    .map(([key, value]) => [key, integer(value, geometryLimits[key], key)]));
}

export function onColor(hex) {
  const text = color(hex);
  const weights = [0.2126, 0.7152, 0.0722];
  const luminance = weights.reduce((total, weight, index) => {
    const channel = Number.parseInt(text.slice(index * 2 + 1, index * 2 + 3), 16) / 255;
    return total + weight * (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  }, 0);
  return luminance > 0.179 ? '#000000' : '#ffffff';
}

export function validate(input = { schema: 2 }) {
  const config = fields(input, ['schema', 'theme', 'preset', 'accent', 'fontSize', 'geometry', 'motion']);
  if (!Object.hasOwn(config, 'schema') || config.schema !== 2) throw new Error('Unsupported schema');
  const named = (key, fallback, choices) => Object.hasOwn(config, key) ? option(config[key], choices) : fallback;
  const result = {
    schema: 2,
    theme: named('theme', 'system', themeNames),
    preset: named('preset', 'precision', presetNames),
    geometry: Object.hasOwn(config, 'geometry') ? checkGeometry(config.geometry) : {},
    motion: Object.hasOwn(config, 'motion') ? verifyMotion(config.motion) : {},
  };
  if (Object.hasOwn(config, 'accent')) result.accent = color(config.accent);
  if (Object.hasOwn(config, 'fontSize')) result.fontSize = integer(config.fontSize, [12, 24], 'fontSize');
  return result;
}

export function migrateGallery(input) {
  const value = fields(input, ['schema', 'preset', 'accent', 'themeMotion', 'durations', 'tokens', 'curve', 'fontSize', 'motionOverrides']);
  if (!Object.hasOwn(value, 'schema') || value.schema !== 1) throw new Error('Not a gallery schema 1 configuration');
  const { motion: base, ...geometry } = fields(value.tokens, [...Object.keys(geometryLimits), 'motion']);
  const { reveal, fade } = fields(value.durations, ['reveal', 'fade']);
  const optional = Object.hasOwn(value, 'motionOverrides')
    ? fields(value.motionOverrides, [...Object.keys(fastLimits), 'scale']) : {};
  const timings = Object.fromEntries(Object.entries(optional).filter(([, v]) => v !== null));
  return validate({
    schema: 2, preset: value.preset, accent: value.accent, fontSize: value.fontSize, geometry,
    motion: { base, reveal, fade, curve: value.curve, themeMode: value.themeMotion, ...timings },
  });
}

function styleEnvironment(scope) {
  if (!scope?.matches?.('[data-iseo]')) throw new TypeError('Iseo scope required');
  return scope.style;
}

export function applyTheme(scope, input) {
  const style = styleEnvironment(scope);
  const config = validate(input);
  scope.dataset.iseoTheme = config.theme;
  scope.dataset.iseoPreset = config.preset;
  scope.dataset.iseoThemeMotion = config.motion.themeMode ?? 'reveal';
  const put = (key, value) => style.setProperty('--iseo-' + key, value);
  for (const key of ['accent', 'on-accent', 'font-size', ...Object.keys(geometryLimits), ...ownedTiming]) {
    style.removeProperty('--iseo-' + key);
  }
  if (config.accent !== undefined) {
    put('accent', config.accent);
    put('on-accent', onColor(config.accent));
  }
  if (config.fontSize !== undefined) put('font-size', config.fontSize + 'px');
  for (const [key, value] of Object.entries(config.geometry)) put(key, value + 'px');
  const { motion } = config;
  const base = motion.base ?? 150;
  const effective = {
    base,
    press: motion.press ?? base,
    indicator: motion.indicator ?? Math.round(base * 220 / 150),
    overlay: motion.overlay ?? Math.round(base * 200 / 150),
    navigation: motion.navigation ?? 280,
  };
  for (const [key, value] of Object.entries(effective)) put(key, (base === 0 ? 0 : value) + 'ms');
  for (const key of ['reveal', 'fade']) {
    if (motion[key] !== undefined) put(key, motion[key] + 'ms');
  }
  if (base === 0) {
    put('scale', 1);
    for (const key of ['button-transition', 'switch-transition', 'thumb-transition']) put(key, 'none');
  } else if (motion.scale !== undefined) put('scale', motion.scale);
  if (motion.curve !== undefined) put('easing', curves[motion.curve]);
  return config;
}

export function validateComponentOverrides(input = {}) {
  return Object.fromEntries(Object.entries(fields(input, Object.keys(overrideLimits)))
    .map(([key, value]) => [key, integer(value, overrideLimits[key], 'component override ' + key)]));
}

export function applyComponentOverrides(scope, input) {
  const style = styleEnvironment(scope);
  const override = validateComponentOverrides(input);
  for (const key of Object.keys(overrideLimits)) style.removeProperty('--iseo-' + key);
  for (const [key, value] of Object.entries(override)) style.setProperty('--iseo-' + key, value + 'px');
  return override;
}
