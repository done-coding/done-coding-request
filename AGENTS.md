# AI 指令 — done-coding-request

## 定位

无业务语义的通用请求库：`@done-coding/request-base` 提供请求执行、结果与错误封装，`request-axios`、`request-ofetch`、`request-uni` 三个适配器把同一套请求契约接到对应的传输层。生产级项目，持续迭代。

## 包管理器

`pnpm`（仓库未锁定 pnpm 版本；不要手改或删除重建 pnpm-lock.yaml）

## 项目命令

| 命令 | 脚本                                                                                                                    |
| ---- | ----------------------------------------------------------------------------------------------------------------------- |
| 全量 | `pnpm check`（Lint + 构建 + 测试，CI 同此）                                                                             |
| 测试 | `pnpm test`（全部包）；单个包 `pnpm -F <包名> test --run`；只跑相对远端 master 改到的包及依赖它的包 `pnpm test:changed` |
| Lint | `pnpm lint`（ESLint 与 Prettier 检查代码文件）                                                                          |
| 构建 | `pnpm -r build`                                                                                                         |
| 清理 | `pnpm -r clean`                                                                                                         |

## 目录导航

根 `README.md` 与领域快照的「结构」一节是目录导航，定位代码时先读它。

---

## 硬规则

规则用带圈字母编号，沿用原编号，作废留空缺位，不重排；新增从 ⓘ 开始。

ⓕ [MUST NOT] 手动逐行调整格式；改动后运行 `pnpm exec prettier --write <本次改动文件>`（依据根 .prettierrc.cjs 与 lint-staged 配置）。

ⓖ [MUST] 对代码中可自动修复的 lint 问题运行 `pnpm exec eslint --fix <本次改动的代码文件>`（依据根 lint-staged）；文档改动运行格式检查，不扩大到全仓代码。

ⓗ [MUST] 跨包引用使用 package.json 的公开入口，适配器单向依赖 base；修改公共结果或错误契约时核对三个适配器及其测试。

## 开发流程

现状写在 `README.md`（整个仓）和 `docs/governance/modules/<领域>/SNAPSHOT.md`（各领域）；改动让其中的事实不再成立时，同一次提交里更新。写法、文档落点、领域划分与批次用法见 `docs/governance/DEVELOPMENT.md`，动这些文档或开批次前读它。
