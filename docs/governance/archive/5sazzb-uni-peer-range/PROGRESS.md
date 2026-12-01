---
id: 5sazzb
title: request-uni 的对等依赖范围改成装得上的写法
modules: [request]
created: 2026-12-01
source: 用户当轮下发（无人值守，在分支上做，走到向 release 提合并请求为止）
after: ""
---

# request-uni 的对等依赖范围改成装得上的写法

目标：`@done-coding/request-uni` 声明的对等依赖 `@dcloudio/uni-app@^2.0.0` 匹配不到 npm 上任何版本，空项目里装不上。只修声明，功能不动。修复在分支 `fix/uni-peer-range` 上做。

达标标准（用本次预发布出来的版本，在仓外空目录里验证）：

- 先装一个真实存在的 uni-app 版本，再装 request-uni：npm 与 pnpm 都成功，没有对等依赖的报错或冲突，不加 `--legacy-peer-deps`、`--force` 之类的参数。
- 装出来能正常导入并发出一次请求（沿用上次的冒烟脚本）。

| 条目             | 结果                       | 提交    |
| ---------------- | -------------------------- | ------- |
| 改对等依赖的范围 | 本机达标；预发布核对见回报 | 4042681 |

## 改前基线（master，request-uni 1.3.2）

- npm，在已装 `@dcloudio/uni-app@2.0.2-5030320261023001` 的空项目里装 `@done-coding/request-uni@1.3.2`：ERESOLVE，退出码 1。原文：`Found: @dcloudio/uni-app@2.0.2-5030320261023001` / `Could not resolve dependency: peer @dcloudio/uni-app@"^2.0.0" from @done-coding/request-uni@1.3.2`，提示用 `--force` 或 `--legacy-peer-deps`。
- npm，在没装 uni-app 的空项目里：ETARGET，`No matching version found for @dcloudio/uni-app@^2.0.0`。
- pnpm 12.15.0，在已装 uni-app 的项目里：装上了，没有对等依赖警告；在没装 uni-app 的空项目里：`Failed to resolve @dcloudio/uni-app@^2.0.0`，退出码 1。
- 用 npm 自带的 semver 把 `^2.0.0` 对 uni-app 在 npm 上的全部 1048 个版本逐个匹配：一个都不匹配。
- 现状文档形状检查：退出码 0。

## 查到的 uni-app 版本规律

- npm 上没有不带后缀的版本。按前缀分：`2.0.2-<编号>` 74 个、`2.0.2-alpha-<编号>` 222 个、`2.0.1-alpha-<编号>` 19 个（2022 年 9 至 11 月）、`3.0.0-<编号>` 87 个、`3.0.0-alpha-<编号>` 627 个、`0.0.1-nvue3.<编号>` 19 个。
- dist-tags：`latest` 与 `next` 指向 `2.0.2-<编号>`，`alpha` 指向 `2.0.2-alpha-<编号>`，`vue3` 指向 `3.0.0-alpha-<编号>`。
- `2.0.x` 依赖 `@vue/composition-api`，是 Vue2 版；`3.0.0` 依赖 `@vue/shared` 3.x，是 Vue3 版。
- 官方 CLI 文档（uniapp.dcloud.net.cn 的 quickstart-cli 页）没有逐项解释版本号，只要求 IDE、编译器与 uni-app 运行时的版本保持一致，并用 `@dcloudio/uvm` 升级编译器版本。

## 改后检查（发布前，本机）

- 新范围 `^2.0.2-0` 对全部版本逐个匹配：`2.0.2-<编号>` 74/74、`2.0.2-alpha-<编号>` 222/222，其余前缀 0。
- 本机打包的 request-uni 压缩包（`pnpm pack`，对等依赖为 `^2.0.2-0`）：
  - npm，先装 uni-app 再装：成功，退出码 0。
  - pnpm，先装 uni-app 再装：成功，没有对等依赖警告。
  - npm，空项目直接装：成功，自动装上 `latest` 标签的 `2.0.2-5030320261023001`。
  - npm，已装 Vue3 版 uni-app 的项目：仍然 ERESOLVE，与改前一致，这是范围有意不包含的情况。
- `pnpm check`：退出码 0，216 条通过。
- 现状文档形状检查：退出码 0。
- 本机 pnpm 12.15.0 跑 `pnpm install --frozen-lockfile` 会因为依赖的构建脚本未批准而退出码 1；锁文件校验本身通过，与本次改动无关。在临时克隆里用 CI 的 pnpm 10.33.0（`CI=true`）跑 `pnpm install --frozen-lockfile`：退出码 0，工作区无改动。

## 自定事项

- ⓐ 范围写 `^2.0.2-0`，只覆盖 Vue2 版的 2.0.2 系列，不把 Vue3 版（3.0.0 系列）纳入：原声明就是 2.x，本仓也没有在 Vue3 版上验证过。理由与放弃的写法见 `docs/decisions/0008-uni-peer-range.md`。
- ⓑ 不纳入 2022 年的 19 个 `2.0.1-alpha` 版本。
- ⓒ 没有改开发依赖里固定的 `@dcloudio/uni-app` 版本，它本来就在新范围内。

## 总结

### 做成的

- 提交 4042681（分支 `fix/uni-peer-range`）：对等依赖改为 `^2.0.2-0`，同步领域快照与 uni 包 README，新增决策记录 0008。本机检查见「改后检查」，均通过。
- 收尾提交（本进度单归档所在的提交）：批次归档，重生成清单。
- 预发布与用预发布版本做的达标验证在推送之后进行，结果写在会话回报里，不回填本进度单。

### 等你做的动作

- 预发布核对通过后会向 release 提合并请求，由你决定是否合并。

### 供你知道的

- 不是破坏性变更：原范围匹配不到任何 uni-app 版本，新范围只放宽。提交类型为 `fix`，只有 request-uni 一个包会出新版本。
- Vue3 版 uni-app 项目用 npm 装仍会报对等依赖冲突，与改前一致；要支持需先在 Vue3 版上验证。
- 本机全局 pnpm 是 12.15.0：`install` 遇到未批准的依赖构建脚本会报错退出；它还默认带发布时长限制，刚发布的版本按 `@latest` 可能解析到旧版。CI 与发版用的是 10.33.0，不受影响。
