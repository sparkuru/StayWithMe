# 从源码到交付文件

同一套配色可以交给多个平台。`--theme firefly` 选择名为 **SWM Firefly** 的主题族，`--target firefly` 生成 **Firefly 平台**的 v2 主题包，其中也包含 StayWithMe。`light` 和 `dark` 才是每个主题族的明暗方案。

## 修改从哪里开始

| 要改的内容 | 源码 |
| --- | --- |
| 共用语义变量、颜色解析、正文规则 | [src/core/](../src/core/) 中的 `colors.css`、`palette.mjs`、`prose.css` |
| 主题名称、明暗色板、打印样式、启用的平台 | [src/themes/](../src/themes/) 下每个主题族的 `theme.json` 及其引用文件 |
| 产品选择器、颜色映射、协议字段 | [src/adapters/](../src/adapters/) 下对应的平台目录 |

[源码加载器](../scripts/sources.mjs) 读取所有主题声明并展开色板引用。[Dispatcher](../scripts/dispatcher.mjs) 选择主题和目标，收集各适配器生成的文件。Web 将共享正文规则限定到容器内，Firefly 把原始 `:scope` 规则嵌入文章 JSON，并复用 Terminal 的颜色映射。

## 哪些文件交给使用者

- **Git** 跟踪 `dist/` 下的六个目录。克隆后即可使用 `typora/` 的安装文件、`firefly/` 的清单和主题 JSON，以及 `palettes/`、`markdown/`、`web/` 和 `terminal/` 的 CSS。修改源码后需重新构建。
- **npm** 保留上述目录结构。全量构建更新 [package.json](../package.json) 的 `files` 清单。应用仍用[原有入口](../readme.md#npm)导入，例如 `firefly/dark.css` 对应 `dist/palettes/firefly/dark.css`。

[编写主题和适配器](authoring.md) · [选择构建范围](dispatcher.md)
