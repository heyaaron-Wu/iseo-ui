# Iseo UI Composition

A small, dependency-free ES module package for building native control layouts and SVG icons. Version 0.1.0-alpha.1 is experimental. The host manages data, permissions, actions and styling.

## Install locally

After obtaining the verified tarball, run `npm install --offline --ignore-scripts ./iseo-ui-composition-0.1.0-alpha.1.tgz`. This package is not published to the npm Registry.

## API

- `iseo-ui-composition/layout`: `validateLayout(input)` validates a schema-1 layout; `mountLayout(element, input, callbacks)` creates labeled native controls. The returned handle has `snapshot()`, `setValue(id,value)`, and `dispose()`. Blocks: text, metric, select, range, toggle and action. Input is parsed JSON, not executable code. An action requires a host callback; there is no network or arbitrary HTML evaluation.
- `iseo-ui-composition/icons`: `iconNames` and `createIcon(document,name,options)`. Decorative by default. Use a label for meaningful standalone SVGs; name icon-only buttons separately.
- `iseo-ui-composition/styles.css`: optional layout styling.
- `iseo-ui-composition/workspace.css`: responsive two-column workspace with CSS custom properties for spacing.

```js
import { mountLayout } from 'iseo-ui-composition/layout';
const view = mountLayout(document.querySelector('#settings'), {
  schema: 1, title: 'Appearance',
  sections: [{title: 'Layout', blocks: [
    {type: 'range', id: 'gap', label: 'Gap', min: 0, max: 32, step: 1, value: 12},
    {type: 'metric', source: 'gap', label: 'Spacing', suffix: 'px'}
  ]}]
});
view.setValue('gap', 16);
// On unmount: view.dispose();
```

Use a bundler or explicit browser module URLs. No full framework, SSR or screen-reader certification is claimed. MIT covers the Iseo-owned package contributions; Feather geometry retains the original MIT copyright and license, see THIRD-PARTY-NOTICES.md.
