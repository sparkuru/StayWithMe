# Firefly 外部主题包 v2

这里的 Firefly 指消费主题包的平台。命令中的 `--target firefly` 会汇总所有启用该平台的主题族，`--theme firefly` 则选择名为 SWM Firefly 的主题族。

StayWithMe 使用命名空间 `swm`。本地目录、Git、`.tgz` 和 npm 包都使用相同的目录结构。Firefly 仅从包根目录下的 [dist/firefly/firefly.theme.json](../dist/firefly/firefly.theme.json) 读取清单，且只支持 `schemaVersion` 为 `2` 的清单。清单中的资源路径相对于清单所在目录，六份 JSON 均位于 [dist/firefly/themes/](../dist/firefly/themes/)。

## 刷新现有博客 11-firefly

博客的 `config/themes.toml` 已声明 `swm`，直接刷新已有副本。**不要重复添加 `[[packages]]`，也无需改动默认主题。**

假设两个仓库同级，Firefly 已安装依赖。先确认旧副本和许可证可恢复。从 `24-StayWithMe` 根目录执行以下命令。每次新建暂存目录，在其中保留 `dist/firefly/` 目录结构。传给 `vendor` 的是暂存根目录 `/app/$incoming`。容器内的 `/app` 对应宿主机的 `11-firefly` 根目录。

```sh
(
    set -e
    cd ../11-firefly
    mkdir -p .firefly/incoming
    incoming=$(mktemp -d .firefly/incoming/swm.XXXXXXXX)
    mkdir -p "$incoming/dist/firefly/themes"
    cp ../24-StayWithMe/dist/firefly/firefly.theme.json "$incoming/dist/firefly/"
    cp ../24-StayWithMe/dist/firefly/themes/*.json "$incoming/dist/firefly/themes/"
    ./sam npm run themes -- vendor swm "/app/$incoming"
    cp ../24-StayWithMe/license vendor/themes/swm.LICENSE
    ./sam npm run themes -- update swm
    ./sam npm run themes -- verify --offline
    ./sam npm run themes -- prepare
)
```

`vendor` 校验命名空间和资源，仅将清单及其声明的 JSON 写入 `vendor/themes/swm/dist/firefly/`。许可证单独保存在同级的 `vendor/themes/swm.LICENSE`。`vendor` 不更新锁文件。若 `update swm` 失败，先恢复原副本和许可证再重试。成功后核对副本、许可证及 `config/themes.lock.json`，重启开发服务。

## 在尚未声明 swm 的 Firefly 中首次接入

仅当 `config/themes.toml` 中没有 `swm` 时，添加以下声明。文件不存在时可新建。路径相对于 `config/`。

```toml
[[packages]]
namespace = "swm"
source = { type = "directory", path = "../vendor/themes/swm" }
```

按上面的流程复制并导入。首次接入时，将其中的 `./sam npm run themes -- update swm` **替换为** `./sam npm run themes -- import`，随后照常离线验证并执行 `prepare`。后续刷新使用 `update swm`。

默认导入全部主题。可在同一包声明内添加 `terminal = ["stay-with-me-dark"]` 或 `content = ["firefly"]` 限制范围。空数组禁用该类，至少保留一个主题。若设置了默认主题，确保它仍在导入范围内。

## 选择主题

| 外观 | Terminal 命令 |
| --- | --- |
| StayWithMe 浅色 | `theme firefly-ext-swm-stay-with-me-light` |
| StayWithMe 深色 | `theme firefly-ext-swm-stay-with-me-dark` |
| SWM Firefly 浅色 | `theme firefly-ext-swm-firefly-light` |
| SWM Firefly 深色 | `theme firefly-ext-swm-firefly-dark` |

文章、页面和 Memo 的 frontmatter 可独立选择 `ext-swm-stay-with-me` 或 `ext-swm-firefly`。

```yaml
---
contentTheme: ext-swm-stay-with-me
---
```

深色 Terminal 自动启用文章的深色配色。其他布局默认浅色。内置主题和外部主题的 ID 相互独立。

## 样式范围

文章主题的排版设置包括衬线标题、1.35 倍行高、1.35em 段落间距和普通代码块 4ch 缩进。每份文章 JSON 的 `stylesheet` 直接嵌入共享规则，无需另行加载 CSS。消费端需支持协议 v2。

[共享源码](../src/core/prose.css) 使用单选择器的平铺 `:scope` 规则。二至六级标题使用强调色竖线，列表项行高为 1.3，无序圆点和引用竖线使用链接色，有序编号使用强调色。独立 Web 入口将规则限定在文章内，并跳过任务列表的自定义圆点。一级标题横幅属于 Web 和 Typora，Firefly 使用主色标题文字。代码工具、图表、滚动和 Shiki 高亮由网站管理。

## 更新与发布

- 修改共享规则、CSS 色板或 [映射](../src/adapters/firefly/index.mjs) 后执行 `npm run build`。版本取自 package.json，发布新版本时同步递增。不要手改生成的 JSON。
- 将源码和所有受影响的[构建产物](architecture.md)一起提交，包括 `dist/firefly/` 下的清单和六份 JSON。Git 导入必须固定到包含这些文件的提交或标签，Firefly 不会执行构建。
- `npm pack` 自动重建，并同时打包协议文件和独立 Web CSS。npm 来源需要先发布对应的精确版本。
