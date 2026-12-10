<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="site/brand/logo-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="site/brand/logo-light.svg">
  <img src="site/brand/logo-light.svg" width="272" alt="Iseo UI">
</picture>

**Less to work around**  
**More room to create**

A design system for building interfaces with a visual language of their own.

[Website](https://heyaaron-wu.github.io/iseo-ui/) · [Documentation](https://heyaaron-wu.github.io/iseo-ui/docs/index.html) · [Studio](https://heyaaron-wu.github.io/iseo-ui/studio/index.html) · [简体中文](README.zh-CN.md)

</div>

## Make it yours

Start with shared foundations and give each interface its own colour, density and rhythm. Explore light and dark themes, responsive layouts, keyboard interaction and adjustable motion in the live website.

## Six modules

| Module | Purpose |
| --- | --- |
| Core | Design tokens, themes and interaction primitives |
| Patterns | Navigation, menus, drawers and workspace patterns |
| Composition | Layouts, interface composition and icons |
| Data | Comparisons, charts, grids and forms |
| Motion Tools | Easing, animation presets and motion settings |
| Bridge | Shared theme and motion settings across modules |

Explore the [component examples](https://heyaaron-wu.github.io/iseo-ui/examples/components.html) or the [data workbench](https://heyaaron-wu.github.io/iseo-ui/data/workbench.html).

## Local preview

Requires Python 3.12 or newer.

```sh
python tools/build_pages.py --out _pages/iseo-ui
python -m http.server --bind 127.0.0.1 --directory _pages 8000
```

Open http://127.0.0.1:8000/iseo-ui/.

## Availability

This repository contains the published website and its build configuration. Installable component packages and the project license are not yet released.

[Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Third-party notices](THIRD-PARTY-NOTICES.md)
