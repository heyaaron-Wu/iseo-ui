import { featherGeometry } from './feather-geometry.mjs';

const svgNamespace = 'http://www.w3.org/2000/svg';
const strokeAppearance = {
  fill: 'none', stroke: 'currentColor', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
};

export const iconNames = Object.freeze(Object.keys(featherGeometry));

function svgElement(document, tag, attributes) {
  const element = document.createElementNS(svgNamespace, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  return element;
}

export function createIcon(document, name, options = {}) {
  if (typeof document?.createElementNS !== 'function' || !iconNames.includes(name)) throw new TypeError('Unknown icon');
  const { size = 24, strokeWidth = 1.75, label } = options;
  const validLabel = label === undefined || (typeof label === 'string' && label.trim().length > 0 && label.length <= 160);
  if (!Number.isInteger(size) || size < 12 || size > 96 || !Number.isFinite(strokeWidth) ||
      strokeWidth < 1 || strokeWidth > 3 || !validLabel) throw new RangeError('Invalid icon options');
  const semantics = label === undefined ? { 'aria-hidden': 'true' } : { role: 'img', 'aria-label': label };
  const icon = svgElement(document, 'svg', { viewBox: '0 0 24 24', width: size, height: size,
    fill: strokeAppearance.fill, stroke: strokeAppearance.stroke, 'stroke-width': strokeWidth,
    'stroke-linecap': strokeAppearance['stroke-linecap'], 'stroke-linejoin': strokeAppearance['stroke-linejoin'], focusable: 'false',
    ...semantics });
  for (const [tag, attributes] of featherGeometry[name]) icon.append(svgElement(document, tag, attributes));
  return icon;
}
