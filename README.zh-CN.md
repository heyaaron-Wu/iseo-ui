<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/heyaaron-Wu/iseo-ui/main/site/brand/logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/heyaaron-Wu/iseo-ui/main/site/brand/logo-light.svg">
    <img src="https://raw.githubusercontent.com/heyaaron-Wu/iseo-ui/main/site/brand/logo-light.svg" width="272" height="77" alt="Iseo UI">
  </picture>
</h1>

<p align="center"><strong>少一点束缚<br>多一点自己的风格</strong></p>
<p align="center">一套框架无关的 UI 组件库，让产品从共同的设计基础出发，保有自己的视觉语言。</p>
<p align="center"><a href="https://heyaaron-wu.github.io/iseo-ui/index.zh-CN.html">完整官网</a> · <a href="https://heyaaron-wu.github.io/iseo-ui/docs/index.zh-CN.html">文档</a> · <a href="https://heyaaron-wu.github.io/iseo-ui/studio/index.zh-CN.html">Studio</a> · <a href="README.md">English</a></p>

![Iseo UI 官网首页预览](assets/showcase/website-zh.png)

## 为自己的产品设计界面

从统一的设计基础出发，为产品决定自己的色彩、密度和节奏。组件可以单独使用，也能组合成工作台。

- **主题随产品而定。** 用 CSS 变量控制色彩、字体、间距和几何尺寸，覆盖明暗主题。
- **交互符合使用习惯。** 响应式导航、键盘操作与可预期的焦点行为都属于组件设计的一部分。
- **动效交代变化。** 通过缓动、时长和减少动效设置，帮助用户跟上状态切换。

## 六个组件模块

- **Core** 提供设计令牌、主题、控件样式与基础交互。
- **Patterns** 组合导航、菜单、抽屉与工作区交互。
- **Composition** 根据数据搭建布局，提供带可访问语义的 SVG 图标。
- **Data** 面向比较、图表、表格、表单与任务列表。
- **Motion Tools** 管理缓动曲线、动效预设与共享策略。
- **Bridge** 让可选模块接入同一套主题和动效配置。

## Studio 工作台

![Iseo UI Studio 暗色界面与实时组件预览](assets/showcase/studio.png)

体验 [Studio 工作台](https://heyaaron-wu.github.io/iseo-ui/studio/index.zh-CN.html) 与[数据工作台](https://heyaaron-wu.github.io/iseo-ui/data/workbench.zh-CN.html)，自由调整界面配置并实时预览组件。

## 动效体验

<p>
  <img src="assets/showcase/motion-layout.png" width="340" alt="工作区卡片展开与收起">
  <img src="assets/showcase/motion-icon.png" width="340" alt="图标切换为对勾并恢复">
</p>

*截图及动效实录来自此前的 Iseo UI 官网预览，最新体验以在线官网为准。*

在官网探索[动效实验区](https://heyaaron-wu.github.io/iseo-ui/motion/index.zh-CN.html)、[缓动工具](https://heyaaron-wu.github.io/iseo-ui/easing/index.zh-CN.html)与[组件示例](https://heyaaron-wu.github.io/iseo-ui/examples/components.zh-CN.html)。

## 本地预览

克隆[公开官网仓库](https://github.com/heyaaron-Wu/iseo-ui)，在仓库根目录使用 Python 3.12 或更高版本执行：

```sh
python tools/build_pages.py --out _pages/iseo-ui
python -m http.server --bind 127.0.0.1 --directory _pages 8000
```

打开 http://127.0.0.1:8000/iseo-ui/。

## 当前状态

完整双语官网已上线。Composition 与 Data 0.1.0-alpha.1 已公开发行，采用各自包级 MIT 许可。其余四包仍为私有候选。通过 GitHub 发行，不发布至 npm 注册表。

[下载与安装](https://heyaaron-wu.github.io/iseo-ui/release-status.zh-CN.html) · [Composition Release](https://github.com/heyaaron-Wu/iseo-ui/releases/tag/composition-v0.1.0-alpha.1) · [Data Release](https://github.com/heyaaron-Wu/iseo-ui/releases/tag/data-v0.1.0-alpha.1)

下载后在本地项目运行：

```sh
npm install --offline --ignore-scripts ./iseo-ui-composition-0.1.0-alpha.1.tgz
```

[版本记录](https://github.com/heyaaron-Wu/iseo-ui/blob/main/CHANGELOG.md) · [贡献说明](https://github.com/heyaaron-Wu/iseo-ui/blob/main/CONTRIBUTING.md) · [第三方声明](https://github.com/heyaaron-Wu/iseo-ui/blob/main/THIRD-PARTY-NOTICES.md)
