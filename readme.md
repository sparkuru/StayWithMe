# StayWithMe

自用的两套配色, StayWithMe 和 Firefly, 都有深浅色

clone 后直接打开 [Typora 预览](examples/web/index.html) 或 [Web 预览](examples/web/markdown.html), [Firefly 博客导入主题](docs/firefly.md)

## Typora

`主题 → 打开主题文件夹`, 从 [dist/typora/](dist/typora/) 把目录和要用的 CSS 并排放在里面

- StayWithMe 用 `stay-with-me/` + `stay-with-me-light.css` 或 `stay-with-me-dark.css`
- Firefly 用 `firefly/` + `firefly-light.css` 或 `firefly-dark.css`
- 打印只要 `stay-with-me-print.css`

重启 Typora, 切换主题, 打开 [这篇 Markdown](examples/staywithme-preview.md) 看效果

## CSS

- 只要配色, 从 [dist/palettes/](dist/palettes/) 挑一个 `light.css` 或 `dark.css`, 只在 `:root` 定义[变量](src/core/colors.css)
- 只要标题竖线, 列表和引用样式, 引入 [dist/markdown/prose.css](dist/markdown/prose.css), 给正文容器加 `data-swm-prose`
- 整套用 [dist/web/markdown.css](dist/web/markdown.css), 已包含配色和排版, 需要浏览器支持 CSS 嵌套

```html
<article data-article-content data-content-theme="stay-with-me">...</article>
<article data-article-content data-content-theme="firefly" data-swm-scheme="dark">...</article>
```

## npm

在 repo 根目录跑 `npm pack`, 到要用的项目里用 `npm install` 装生成的 `.tgz`

```css
@import "@wkyuu/stay-with-me/web/markdown.css";
```

换掉 `web/markdown.css` 就能单独引入其他样式

- 色板 `stay-with-me/{light,dark}.css`, `firefly/{light,dark}.css`
- 局部排版 `markdown/prose.css`
- 终端 `terminal/firefly-{light,dark}.css`, `terminal/firefly-stay-with-me-{light,dark}.css`

## 维护

改完 [src/](src/) 跑 `npm run build`, `dist/` 和 `package.json` 的变更一起提交

-   [目录结构](docs/architecture.md)
-   [新增主题和适配器](docs/authoring.md)
-   [构建和测试](docs/dispatcher.md)

## 参考

1.   [AWESOME-DESIGN-MD](https://github.com/VoltAgent/awesome-design-md.git)
