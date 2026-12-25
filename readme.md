# StayWithMe

个人自用主题仓库，提供 StayWithMe 和 Firefly 两套深浅配色。

- [安装 Typora 主题](#typora) · 克隆后直接复制 [dist/typora/](dist/typora/)，无需 Node.js。
- [独立复用色板](#独立复用色板) · 只取 CSS 变量，也可以[单独复用正文排版](#复用局部排版)。
- [通过 npm 使用](#npm) · 在项目中导入色板、Web Markdown 或终端样式。
- [接入 Firefly](docs/firefly.md) · 从本地目录、Git、`.tgz` 或 npm 导入四套终端配色和两套文章主题。Firefly 只读取 `schemaVersion` 为 `2` 的 [dist/firefly/firefly.theme.json](dist/firefly/firefly.theme.json) 及其声明的 [dist/firefly/themes/](dist/firefly/themes/) 下的 JSON。

## Typora

克隆后直接打开 [Typora 主题示例](examples/web/index.html) 预览。

1. 在 Typora 中打开「主题 → 打开主题文件夹」。
2. 从 `dist/typora/` 复制所需文件。将配色目录和入口文件并排放在主题目录根层，保留目录内部结构。

   | 主题 | 复制内容 |
   | --- | --- |
   | StayWithMe | `stay-with-me/` 和所需的 `stay-with-me-light.css`、`stay-with-me-dark.css` |
   | Firefly | `firefly/` 和所需的 `firefly-light.css`、`firefly-dark.css` |
   | 打印版 | 只需 `stay-with-me-print.css` |

3. 重启 Typora，在主题菜单中选择主题，打开[预览文档](examples/staywithme-preview.md)查看效果。

npm 包的 `dist/typora/` 中也有这些文件。正文、目录和侧栏使用系统界面字体，标题优先使用系统衬线字体，代码使用系统等宽字体。

## 独立复用色板

克隆后直接从 `dist/palettes/<主题族>/` 复制所需的单个 CSS 文件。以下示例将 StayWithMe 的 `dark.css` 放在当前样式表旁。

```css
@import "./dark.css";

.card {
    color: var(--swm-color-foreground);
    background: var(--swm-color-surface);
    border: 1px solid var(--swm-color-border);
}

.card a {
    color: var(--swm-color-foreground);
    text-decoration-color: var(--swm-color-primary);
}
```

每套配色已包含[共用语义变量](src/core/colors.css)，只在 `:root` 定义自定义属性，不设置元素样式，也不依赖字体或产品适配层。一次引入一套即可。

## npm

在仓库根目录运行 `npm pack`，再在使用方项目中用 `npm install` 安装生成的本地 `.tgz` 文件。以下入口相对于 `@wkyuu/stay-with-me/`，需要项目支持包导入。

| 包内入口 | 用途 |
| --- | --- |
| `stay-with-me/light.css`、`stay-with-me/dark.css` | StayWithMe 全局变量 |
| `firefly/light.css`、`firefly/dark.css` | Firefly 全局变量 |
| `markdown/prose.css` | 仅为 `[data-swm-prose]` 添加标题竖线、列表和引用样式 |
| `web/markdown.css` | 仅作用于指定的文章容器 |
| `terminal/firefly-{light,dark}.css` | Firefly 终端配色 |
| `terminal/firefly-stay-with-me-{light,dark}.css` | StayWithMe 终端配色 |

### Web Markdown

```css
@import "@wkyuu/stay-with-me/web/markdown.css";
```

```html
<article data-article-content data-content-theme="stay-with-me">
    <h2>采集记录</h2>
    <p>正文</p>
</article>
<article data-article-content data-content-theme="firefly" data-swm-scheme="dark">
    <h2>深色文章</h2>
</article>
```

样式面向已经渲染的 HTML，使用原生 CSS 嵌套。普通静态站点也可以直接加载 `dist/web/markdown.css`。
使用文章入口时无需额外加载全局色板。

克隆后直接打开 [Web 排版预览](examples/web/markdown.html) 并排比较两套主题的深浅配色。

### 复用局部排版

已有正文样式时，可单独加载 `dist/markdown/prose.css`，无需 Firefly 或完整 Web 入口。

```css
@import "@wkyuu/stay-with-me/markdown/prose.css";
```

```html
<section data-swm-prose>
    <h2>采集记录</h2>
    <ul><li>检查电量</li></ul>
</section>
```

默认沿用文字颜色。可加载一套全局色板，或在容器上设置优先级更高的 `--article-content-accent` 和 `--article-content-link`。有序列表保留编号。完整 Web 入口已包含这些规则。

## 维护主题

修改 [src/](src/) 后运行 `npm run build`。全量构建会自动更新 [package.json](package.json) 的 `files` 清单。将清单变更和[六个平台目录](docs/architecture.md)中的产物与源码一起提交。Git 忽略 `dist/release/` 和字体文件。

新增主题族后，可通过 `@wkyuu/stay-with-me/<id>/light.css` 或 `dark.css` 导入色板，无需手改包配置或测试。Firefly 平台只读 JSON，名为 `firefly` 的配色也可独立用于 Typora 和 Web。

- [架构与交付文件](docs/architecture.md)
- [新增主题、配色和适配器](docs/authoring.md)
- [Dispatcher 构建、校验和测试](docs/dispatcher.md)

## 参考

[AWESOME-DESIGN-MD](https://github.com/VoltAgent/awesome-design-md.git)
