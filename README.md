<div align="center">
  <h1>Iseo UI</h1>
  <p lang="zh-CN">少一点束缚<br>多一点自己的风格</p>
  <p>Interface foundations with room for your own style.</p>
  <p><a href="README.zh-CN.md">简体中文</a> · <a href="https://heyaaron-wu.github.io/iseo-ui/">Website</a> · <a href="CHANGELOG.md">Changelog</a></p>
</div>

Iseo UI is a design system for building expressive product interfaces around clear styling, interaction and motion conventions. The website brings the bilingual documentation, component examples, Studio, and interactive demos together in light and dark themes.

The system is organized into six areas.

- **Core** provides interface foundations.
- **Patterns** groups reusable interaction patterns.
- **Composition** handles layout and UI composition.
- **Data** provides building blocks for presenting information.
- **Motion Tools** helps define and coordinate transitions.
- **Bridge** connects the system to consuming applications.

## Preview from source

Run these commands from the repository root with Python 3.12 or later. Open `http://127.0.0.1:8000/iseo-ui/` for English or use the language switch for Simplified Chinese.

```sh
python tools/build_pages.py --out _pages/iseo-ui
python -m http.server --bind 127.0.0.1 --directory _pages 8000
```

## Availability

This repository contains the product website and its publishing configuration. Component packages are under private development and unavailable for installation from this repository. Project licensing and package distribution are pending.

[Contributing](CONTRIBUTING.md) · [Release workflow](docs/RELEASE-PROMOTION.md) · [Third-party notices](THIRD-PARTY-NOTICES.md)
