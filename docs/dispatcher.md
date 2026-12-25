# Dispatcher 命令

在仓库根目录使用 Node.js 20 和 npm。构建只用 Node.js 内置模块，打包测试还需要 `tar`。

```sh
npm run validate
npm run build
npm run build -- --theme stay-with-me
npm run build -- --target web
npm run build -- --theme firefly --target typora
npm test
```

`validate` 检查源码并在内存中生成输出，不写文件。`build` 默认构建全部。可在 `--` 后单独或同时指定 `--theme ID` 和 `--target 目标`。两条命令都先读取所有主题，其他主题的声明错误也可能阻止局部构建。

| 目标 | 更新范围 |
| --- | --- |
| `palettes` | 所选主题的 `dist/palettes/<id>/` 深浅色 CSS |
| `typora` | 所选主题的 `dist/typora/` 安装文件 |
| `terminal` | 所选主题的 `dist/terminal/` 配色 CSS |
| `web` | `dist/web/markdown.css` 和 `dist/markdown/prose.css` |
| `firefly` | `dist/firefly/firefly.theme.json` 和 `dist/firefly/themes/*.json` |

即使指定 `--theme`，Web 和 Firefly也会汇总所有启用该平台的主题，避免覆盖掉其他主题。指定的主题未启用目标平台时会报错。

只有不带筛选参数的 `npm run build` 会根据本次输出重新计算 `package.json` 的 `files` 清单。局部构建和 `validate` 都不会更新清单。

删除或重命名主题后，全量构建会将过期路径移出 npm 清单，旧产物不会随包分发。构建不会删除磁盘上的旧文件。请核对并手动移除 六个平台目录中已失效的文件，避免 Git 快照继续保留它们。运行 `npm test` 后，将这些删除记录和 `package.json` 的变更与[其他生成文件](architecture.md) 一起提交。

`npm test` 先运行 [Dispatcher 测试](../tests/dispatcher.test.mjs)，再在临时副本中[打包两次](../scripts/check-package.mjs)，核对六个平台目录的文件列表和内容是否与构建结果一致，并检查归档内容、CSS 与协议的一致性和可重复性。临时目录会在退出时清理。需要保留归档时单独运行 `npm pack`，默认会通过 `prepare` 全量构建。
