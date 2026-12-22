# StayWithMe

仓库提供 Dark、Light 两套配色和独立的 Typora Print 打印主题。

其他项目可以只使用设计变量, 不引入 Typora 的选择器、字体或排版样式

## 目录

```text
css/
├── stay-with-me-dark.css        # Typora 深色主题入口
├── stay-with-me-light.css       # Typora 浅色主题入口（暖象牙白与暮色鸢尾）
├── stay-with-me-print.css       # Typora 打印主题入口
└── stay-with-me/
    ├── core/                    # 跨项目共用的语义变量
    ├── palettes/                # 各配色方案, 每套各自成目录
    │   ├── dark/
    │   └── light/
    └── adapters/
        └── typora/
            ├── shared/          # Typora 共用样式和变量映射
            └── variants/        # Typora 的排版与字体差异
                └── modern/
examples/web/                    # 不依赖 Typora 的网页示例
```

## 在其他项目中使用

将 `css/stay-with-me/core/` 和需要的 `css/stay-with-me/palettes/` 配色目录按原相对路径加入项目, 然后引入该配色. 每个配色文件都会引入共用语义变量; 它们只定义 CSS 自定义属性, 不会设置 HTML 元素的样式, 也不依赖字体或产品适配层. 

```css
@import "./stay-with-me/palettes/dark/colors.css";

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

配色作用于 `:root`, 一次引入一套即可. 

常用变量包括完整列表见 [`core/colors.css`](css/stay-with-me/core/colors.css). 

打开 [`examples/web/index.html`](examples/web/index.html) 可以查看独立网页示例; 将其配色链接改为 `light` 即可查看浅色方案.

## Typora

1. 在 Typora 中打开「主题 → 打开主题文件夹」. 
2. 将 `css/` 下三个 `stay-with-me-*.css` 文件和整个 `stay-with-me/` 文件夹复制到该主题文件夹, 保持相对路径不变. 也可以只复制需要的主题入口, 但仍需保留 `stay-with-me/` 文件夹.
3. 重启 Typora, 在主题菜单中选择对应的 StayWithMe 主题. 

Linux 常见的主题目录为 `~/.config/Typora/themes/`。可用 [预览文档](examples/staywithme-preview.md) 查看效果。

开启 Light 或 Dark 后，正文、目录和侧栏使用系统界面字体，标题优先使用系统衬线字体，代码使用系统等宽字体。主题不包含字体文件，也不加载网络字体。

## Stay With Me Print

打开 [打印样例](examples/staywithme-print.md)，选择「主题 → Stay With Me Print」，再用「文件 → 导出 → PDF」。若导出设置可选主题，请选当前主题。纸张用 A4，缩放 100%，四边页距各 12.7 mm。若导出器覆盖 CSS 页距，请在导出设置中填写相同数值。

编辑时显示连续白纸，实际分页以 PDF 为准。正文小四、1.5 倍行距、首行缩进两字。英文优先使用 Times New Roman，中文优先使用宋体或系统衬线字体。标题沿用原文编号。导出可编辑的 DOCX 时，排版由 Word 参考模板控制。

## 扩展

- **新增配色**：复制 `palettes/` 下的一套方案到新目录, 保留对 `core/colors.css` 的相对引用, 修改色板值及需要覆盖的语义变量. 
- **新增产品适配**：在 `adapters/` 下建立产品目录, 只引用需要的配色和 `--swm-color-*` 变量, 再实现该产品自己的选择器和入口. 不要让产品专用选择器进入 `core/` 或 `palettes/`. 
- **新增 Typora 变体**：在 `adapters/typora/variants/` 下建立目录, 放置与共用样式不同的字体或排版; 新建入口时先引入共用样式, 再引入变体覆盖. 配色与排版变体可以分别选择. 

## refer

1.   [AWESOME-DESIGN-MD](https://github.com/VoltAgent/awesome-design-md.git)
