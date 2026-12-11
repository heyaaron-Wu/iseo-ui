<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/heyaaron-Wu/iseo-ui/main/site/brand/logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/heyaaron-Wu/iseo-ui/main/site/brand/logo-light.svg">
    <img src="https://raw.githubusercontent.com/heyaaron-Wu/iseo-ui/main/site/brand/logo-light.svg" width="272" height="77" alt="Iseo UI">
  </picture>
</h1>

<p align="center"><strong>Less to work around<br>More room to create</strong></p>
<p align="center">A framework-independent UI library for building interfaces with a visual language of their own.</p>
<p align="center"><a href="https://heyaaron-wu.github.io/iseo-ui/">Website</a> · <a href="https://heyaaron-wu.github.io/iseo-ui/docs/index.html">Documentation</a> · <a href="https://heyaaron-wu.github.io/iseo-ui/studio/index.html">Studio</a> · <a href="README.zh-CN.md">简体中文</a></p>

![Iseo UI homepage preview](assets/showcase/website-en.png)

## Design for your product

Start with shared foundations and give each interface its own colour, density and rhythm. Compose what you need, from a single native control to a full workspace.

- **Make the theme yours.** Use CSS variables for colour, type, spacing and geometry, with light and dark theme support.
- **Make interactions feel familiar.** Responsive navigation, keyboard operation and predictable focus are part of the component design.
- **Give motion a job.** Use easing, timing and reduced-motion settings to make changes easier to follow.

## Six modules

- **Core** provides tokens, themes, control styles and interaction primitives.
- **Patterns** combines navigation, menus, drawers and workspace behaviours.
- **Composition** builds layouts from data and supplies a small set of accessible SVG icons.
- **Data** provides comparisons, charts, grids, forms and task lists.
- **Motion Tools** brings easing, animation presets and shared motion policy into one place.
- **Bridge** connects optional modules to the same theme and motion settings.

## Inside Studio

![Iseo UI Studio, with theme controls and live component previews](assets/showcase/studio.png)

Explore the [live Studio](https://heyaaron-wu.github.io/iseo-ui/studio/index.html) and [data workbench](https://heyaaron-wu.github.io/iseo-ui/data/workbench.html) to customise the interface and preview components in context.

## Motion in use

<p>
  <img src="assets/showcase/motion-layout.png" width="340" alt="Workspace card expanding and collapsing">
  <img src="assets/showcase/motion-icon.png" width="340" alt="Icon changing into a check and back">
</p>

*The screenshots and animations are recorded from an earlier Iseo UI website preview; explore the live website for the current version.*

Explore the [motion lab](https://heyaaron-wu.github.io/iseo-ui/motion/index.html), [easing tools](https://heyaaron-wu.github.io/iseo-ui/easing/index.html) and [component examples](https://heyaaron-wu.github.io/iseo-ui/examples/components.html) on the live website.

## Local preview

Clone the [public website repository](https://github.com/heyaaron-Wu/iseo-ui) and run these commands from its root with Python 3.12 or newer:

```sh
python tools/build_pages.py --out _pages/iseo-ui
python -m http.server --bind 127.0.0.1 --directory _pages 8000
```

Open http://127.0.0.1:8000/iseo-ui/.

## Project status

The full bilingual website is live. Composition and Data 0.1.0-alpha.1 are public packages under their respective package-scoped MIT licenses. The other four modules remain private candidates. Distributed through GitHub, not the npm Registry.

[Downloads and installation](https://heyaaron-wu.github.io/iseo-ui/release-status.html) · [Composition Release](https://github.com/heyaaron-Wu/iseo-ui/releases/tag/composition-v0.1.0-alpha.1) · [Data Release](https://github.com/heyaaron-Wu/iseo-ui/releases/tag/data-v0.1.0-alpha.1)

After downloading the tarball, run locally:

```sh
npm install --offline --ignore-scripts ./iseo-ui-composition-0.1.0-alpha.1.tgz
```

[Changelog](https://github.com/heyaaron-Wu/iseo-ui/blob/main/CHANGELOG.md) · [Contributing](https://github.com/heyaaron-Wu/iseo-ui/blob/main/CONTRIBUTING.md) · [Third-party notices](https://github.com/heyaaron-Wu/iseo-ui/blob/main/THIRD-PARTY-NOTICES.md)
