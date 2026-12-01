---
id: m05swr
title: 修调试开关并补许可证文件
modules: [request]
created: 2026-12-01
source: 用户当轮下发（无人值守，在分支上做，不合进 master）
after: ""
---

# 修调试开关并补许可证文件

目标：修掉调试开关大小写不一致的缺陷，并给仓根与四个包补许可证文件。功能改动，在分支 `fix/debug-flag-and-license` 上做，不合进 master。各条目正文与达标标准见同目录的条目文件。

| 条目                | 结果 | 提交    |
| ------------------- | ---- | ------- |
| 9wiodm 修调试开关   | 达标 | 0f5fab2 |
| nezn1g 补许可证文件 | 达标 | 0f5fab2 |

## 改前基线（master 3baaaa4，工作区干净）

- 新增调试矩阵（`tests/debug-contract.ts`，三个适配器各 4 条）在未修复代码上：每个适配器 3 条失败、1 条通过（「未开启调试时不打印」本来就成立）。失败原文：`未打印网络阶段日志，实际阶段：["1 发起请求前阶段"]`；`debug` 在 `true` 与 `false` 时都出现在传给底层请求库的配置里。
- 四个包 `npm pack --dry-run` 列出的文件只有 README.md、es、lib、package.json、types，没有许可证文件；仓根与包目录无 `LICENSE*`。
- 作者：四个包 package.json 的 `author` 均为 `JustSoSu`。首次发布年份：npm 公开元数据 `time.created`，四个包都是 2024（2024-03-29 至 2024-04-01）。

## 改后检查

- 新增调试矩阵：三个适配器各 4 条全部通过（修复前各 3 条失败）。
- 四个包 `npm pack --dry-run --ignore-scripts` 与 `pnpm pack --dry-run`（pnpm 10.33.0）列出的文件里都有 `LICENSE`。
- `pnpm exec eslint --fix <本批代码文件>` 退出码 0；`pnpm -r exec tsc --noEmit` 退出码 0（初次因新测试的包体类型报 TS2322，已改测试）。
- `pnpm check`：退出码 0，216 条通过（base 2、axios 75、ofetch 68、uni 71；比改前多 12 条）。
- 现状文档形状检查：退出码 0。
- 代码改动只有 4 行：base 在传给 `issue` 的配置里加 `DEBUG`；三个适配器把 `debug` 加进不交给底层请求库的字段。没有改任何导出的类型或函数签名。

## 对使用者是不是破坏性变更

不是。依据：

- 对外调用方式不变：`createRequest` 的配置项、`request(apiConfig, debug?)` 的签名、导出的类型与函数都没有改（`git diff master -- 'packages/*/src/main.ts'` 只有上面 4 行实现改动）。
- 适配器使用者看到的变化只有两处：开启调试时多打印网络阶段日志（这是文档承诺的行为）；底层请求库与 `beforeRequest` 收到的配置里不再有小写 `debug`。后者从来不在任何类型声明里（axios、ofetch、uni.request 的选项类型都没有它，`IssueConfig` 声明的是 `DEBUG`），底层请求库也不认识这个选项，只有绕过类型去读 `config.debug` 的代码会受影响。
- 直接使用 base、自己写 `issue` 的使用者：`issue` 的配置里照旧有小写 `debug`，另外多了类型里早就声明的 `DEBUG`。
- 许可证文件只增加了包内文件，不影响运行。
- 因此提交类型用 `fix`，不带 BREAKING CHANGE。

## 自定事项

- ⓐ base 同时保留小写 `debug`（与 `DEBUG` 并存），避免直接用 base 的自定义 `issue` 静默失去调试开关；理由写成 `docs/decisions/0007-debug-flag-in-issue-config.md`。要彻底去掉小写，删 base 那一行即可，但那是不兼容变更。
- ⓑ 适配器只把小写 `debug` 加进剔除列表；`DEBUG` 本来就被解构取出，不会下传。副作用是各适配器的 `beforeRequest` 收到的配置里也不再有 `debug`，已写进领域快照。
- ⓒ 新用例不用 MSW，而是替换传输层（axios 的 `adapter`、伪造的 `Fetch`、替换全局 `uni.request`），这样能拿到真正交给底层请求库的配置；矩阵放 `tests/debug-contract.ts`，沿用已有共用矩阵的写法。
- ⓓ 许可证用标准 MIT 文本，`Copyright (c) 2024 JustSoSu`；仓根一份，四个包目录各复制一份。npm 打包会自动带上包目录下的 `LICENSE`，不用改 `files` 字段。
- ⓔ 首次发布年份取自 npm 公开元数据（只查了这四个公开包名的 `time.created`），git 历史最早提交也在 2024。

## 总结

### 做成的

- 9wiodm 与 nezn1g 一起在提交 0f5fab2（分支 `fix/debug-flag-and-license`）：调试开关修复、三个适配器共 12 条新用例、仓根与四包 `LICENSE`、领域快照与包 README 更新、决策记录 0007。检查结果见「改后检查」，均通过。
- 收尾提交（本进度单归档所在的提交）：回填结果，删除条目文件，批次归档，重生成清单。分支未合并，已切回 master。

### 等你做的动作

- 决定是否合并分支 `fix/debug-flag-and-license` 到 master 并推送；合并、推送、发版都没有做。

### 供你知道的

- 不是破坏性变更，依据见上文同名一节；提交类型为 `fix`，按 conventional commits 会是补丁版本。
- `lerna.json` 的 `ignoreChanges` 只忽略 Markdown 与测试文件，`LICENSE` 不在其中；下次发版四个包都会因新增 `LICENSE` 被判为有变更（这一批本来也改了四个包的代码或文档）。
- 本批改动在分支上，master 上的领域快照与包 README 仍写着「调试日志不打印网络阶段」，合并后才一致。
