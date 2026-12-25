# 编写主题与适配器

## 从 StayWithMe 复制一个主题族

在仓库根目录执行以下命令，目标目录应尚不存在。

```sh
cp -R src/themes/stay-with-me src/themes/aurora
```

打开复制出的 `src/themes/aurora/theme.json`，修改[原声明](../src/themes/stay-with-me/theme.json)中的两个字段，保留其余字段。

```diff
-  "id": "stay-with-me",
-  "label": "StayWithMe",
+  "id": "aurora",
+  "label": "Aurora",
```

`id` 必须唯一，以小写字母开头，后续可用小写字母、数字及分隔单词的连字符。`label` 用于显示。可调整 `order` 改变排序。复制时也带入了打印版，如不需要可移除 `variants.print`。

1. 编辑 `palettes/light/colors.css` 和 `palettes/dark/colors.css`。保留对 [core/colors.css](../src/core/colors.css) 的相对引用。需要解析的颜色使用十六进制值或简单的 `var(--swm-…)` 别名。
2. 要换一套配色，可复制已有配色目录，修改颜色及语义变量，再把 `variants.light` 或 `variants.dark` 指向新文件。路径相对于 `theme.json`。两项都必填。
3. 在 `targets` 中保留需要的平台。`palettes` 仅用于命令行。运行 `npm run validate` 和 `npm run build -- --theme aurora --target palettes`，查看 `dist/palettes/aurora/light.css` 和 `dark.css`。

运行 `npm run build` 全量构建，再运行 `npm test`。构建和打包测试会自动发现 Aurora，无需手改包配置或测试代码。可直接导入 `@wkyuu/stay-with-me/aurora/light.css`。将自动更新的 `package.json` 与源码和[生成文件](architecture.md) 一起提交。

## 新增 Typora 排版变体

在 [variants/](../src/adapters/typora/variants/) 新建目录，只写字体或排版差异。按共用样式在前、变体覆盖在后的顺序组织入口，并在 [Typora 适配器](../src/adapters/typora/index.mjs) 中接入。配色由 `variants` 路径指定，当前 `profile` 只支持 `modern`（默认）和 `firefly`，后者也影响颜色映射。

## 新增平台适配器

以新增 `reader` 为例，可参考 [Terminal 适配器](../src/adapters/terminal/index.mjs)。

1. 在 `src/adapters/reader/index.mjs` 导出 `build(themes, emit)`。遍历主题及其 `palettes`，用 `emit(path, text)` 提交输出。每个文件路径只能使用一次。产品选择器放在适配器中，按需引用色板和 `--swm-color-*`，保持核心与色板通用。
2. 将 `reader` 加入 [platforms](../scripts/sources.mjs)，在 [Dispatcher](../scripts/dispatcher.mjs) 导入模块并添加 `case 'reader'`。独立文件传入 `selected.filter(enabled)`，跨主题汇总文件传入 `themes.filter(enabled)`。
3. 在要支持该平台的主题声明中将 `reader` 加入 `targets`。运行 `npm run validate`，再用 `npm run build -- --target reader` 检查输出和作用范围。
