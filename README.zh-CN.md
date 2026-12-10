<div align="center">
  <h1>Iseo UI</h1>
  <p>少一点束缚<br>多一点自己的风格</p>
  <p>用清晰的组件、交互与动效规则，为你的产品保留自己的风格。</p>
  <p><a href="README.md">English</a> · <a href="https://heyaaron-wu.github.io/iseo-ui/index.zh-CN.html">完整官网</a> · <a href="CHANGELOG.md">版本记录</a></p>
</div>

Iseo UI 是面向产品界面的设计系统。完整官网包含双语文档、组件示例、Studio 和交互演示，支持明暗主题。

Iseo UI 包括六个模块。

- **Core** 提供界面基础能力。
- **Patterns** 整理常见、可复用的交互模式。
- **Composition** 负责布局与界面组合。
- **Data** 提供组织和展示信息的基础组件。
- **Motion Tools** 帮助定义和协调过渡动效。
- **Bridge** 连接设计系统与实际消费应用。

## 从源码预览

在仓库根目录使用 Python 3.12 或更高版本执行以下命令。打开 `http://127.0.0.1:8000/iseo-ui/`，使用页面顶部的语言切换进入简体中文页面。

```sh
python tools/build_pages.py --out _pages/iseo-ui
python -m http.server --bind 127.0.0.1 --directory _pages 8000
```

## 当前状态

本仓库包含官网及其部署配置。组件包仍处于私有开发阶段，本仓库暂无组件安装入口。项目许可证及包分发仍待确认。

[贡献说明](CONTRIBUTING.md) · [发行流程](docs/RELEASE-PROMOTION.md) · [第三方声明](THIRD-PARTY-NOTICES.md)
