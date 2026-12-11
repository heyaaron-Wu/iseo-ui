# Iseo UI Data

Version 0.1.0-alpha.1. Native ES modules with no mandatory runtime dependencies. Data models and DOM renderers are separate; the host supplies data and controls business logic. This alpha does not certify all devices, frameworks or accessibility.

After downloading the verified GitHub release tarball, install locally: `npm install --offline --ignore-scripts ./iseo-ui-data-0.1.0-alpha.1.tgz`. No npm Registry publication.

| Entry | Purpose |
| --- | --- |
| `/comparison` | Compare rows across selectable non-negative metrics |
| `/estimate` | Ideal payload transfer-time calculation |
| `/series` | Native SVG line or bar chart with a data table |
| `/grid` | Filter, sort and paginate tabular data |
| `/form` | Conditional fieldsets and validated submission callback |
| `/tasks` | Local task state and progress display |
| `/styles.css` | Optional data presentation styles |
| `/interaction.css` | Optional interaction styles |

```js
import { createGrid, mountGrid } from 'iseo-ui-data/grid';
const state = createGrid({
  columns: [{ id: 'name', label: 'Name', kind: 'text' }],
  rows: [{ id: '1', cells: { name: 'Sample' } }]
});
const view = mountGrid(document.querySelector('#table'), state);
// On unmount: view.dispose(); state.dispose();
```

CSS is optional. Use a bundler or explicit browser module URLs. The task state is a UI model, not a job runner; the payload estimate is not a speed test. MIT applies to this package. No external data service is included.
