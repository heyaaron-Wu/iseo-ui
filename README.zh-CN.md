<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="site/brand/logo-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="site/brand/logo-light.svg">
  <img src="site/brand/logo-light.svg" width="272" alt="Iseo UI">
</picture>

**少一点束缚**  
**多一点自己的风格**

一套面向产品界面的设计系统，让产品保有自己的视觉语言。

[完整官网](https://heyaaron-wu.github.io/iseo-ui/index.zh-CN.html) · [文档](https://heyaaron-wu.github.io/iseo-ui/docs/index.zh-CN.html) · [Studio](https://heyaaron-wu.github.io/iseo-ui/studio/index.zh-CN.html) · [English](README.md)

</div>

## 为自己的产品设计界面

从统一的设计基础出发，为产品决定自己的色彩、密度和节奏。在官网体验明暗主题、响应式布局、键盘交互及可调节动效。

## 六个模块

| 模块 | 用途 |
| --- | --- |
| Core | 设计令牌、主题与基础交互 |
| Patterns | 导航、菜单、抽屉与工作区模式 |
| Composition | 布局、界面组合与图标 |
| Data | 比较、图表、表格与表单 |
| Motion Tools | 缓动曲线、动效预设及配置 |
| Bridge | 跨模块共享主题与动效设置 |

浏览[组件示例](https://heyaaron-wu.github.io/iseo-ui/examples/components.zh-CN.html)或[数据工作台](https://heyaaron-wu.github.io/iseo-ui/data/workbench.zh-CN.html)。

## 本地预览

需要 Python 3.12 或更高版本。

```sh
python tools/build_pages.py --out _pages/iseo-ui
python -m http.server --bind 127.0.0.1 --directory _pages 8000
```

打开 http://127.0.0.1:8000/iseo-ui/。

## 当前状态

本仓库包含已上线的官网及构建配置。可安装组件包和项目许可证尚未正式发行。

[版本记录](CHANGELOG.md) · [贡献说明](CONTRIBUTING.md) · [第三方声明](THIRD-PARTY-NOTICES.md)
