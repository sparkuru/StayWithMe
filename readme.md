# StayWithMe

个人自用主题仓库

直接打开 [网页示例](examples/web/index.html) 预览.

## usage

将 `css/stay-with-me/core/` 和需要的 `css/stay-with-me/palettes/` 配色目录按原相对路径加入项目, 然后引入该配色. 

每个配色文件都会引入共用语义变量; 

它们只定义 CSS 自定义属性, 不会设置 HTML 元素的样式, 也不依赖字体或产品适配层. 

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

## Typora

1. 在 Typora 中打开「主题 → 打开主题文件夹」. 
2. 安装 StayWithMe 时，将 `css/stay-with-me/` 文件夹和需要的 `stay-with-me-*.css` 文件并排放在主题目录根层. 
3. 重启 Typora, 在主题菜单中选择对应的主题.

可用 [预览文档](examples/staywithme-preview.md) 查看效果. 

正文、目录和侧栏使用系统界面字体，标题优先使用系统衬线字体，代码使用系统等宽字体. 

## extension

### 新增配色

复制 `palettes/` 下的一套方案到新目录, 保留对 `core/colors.css` 的相对引用, 修改色板值及需要覆盖的语义变量. 

### 新增产品适配

在 `adapters/` 下建立产品目录, 只引用需要的配色和 `--swm-color-*` 变量, 再实现该产品自己的选择器和入口. 

不要让产品专用选择器进入 `core/` 或 `palettes/`. 

### 新增 Typora 变体

在 `adapters/typora/variants/` 下建立目录, 放置与共用样式不同的字体或排版; 

新建入口时先引入共用样式, 再引入变体覆盖. 配色与排版变体可以分别选择. 

## refer

1.   [AWESOME-DESIGN-MD](https://github.com/VoltAgent/awesome-design-md.git)
