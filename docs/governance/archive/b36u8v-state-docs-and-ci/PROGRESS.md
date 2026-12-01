---
id: b36u8v
title: 现状文档 3.0 试改与自动测试流水线
modules: [request]
created: 2026-12-01
source: 用户当轮下发（无人值守）
after: ""
---

# 现状文档 3.0 试改与自动测试流水线

目标：现状文档按 harness-workspace 3.0 的写法改写（试改，结果用来决定别的仓怎么改）；加一条推送与合并请求时自动跑检查的流水线。各条目正文与达标标准见同目录的条目文件。

| 条目                                   | 结果                       | 提交    |
| -------------------------------------- | -------------------------- | ------- |
| lr3n7d 现状文档按 3.0 写法改写（试改） | 达标                       | 28a6d02 |
| q8c4tw 加一条自动跑测试的流水线        | 达标（云端首跑待推送后看） | fad69a3 |

## 改前基线（2026-12-01，master，工作区干净）

- 现状文档形状检查：退出码 1，7 处不合格，全部在领域快照（批次号 2 处、超 240 字符 5 行、多版本号 1 行；同一行可计多处）。
- `dc-harness check --dir docs/governance`：退出码 0；归属闸、引用闸、缺口表闸未启用（MODULES 无共享骨架表，SNAPSHOT 无缺口表）。
- `dc-harness lists --check --dir docs/governance`：退出码 0。
- `dc-harness instructions`：退出码 0，根 `AGENTS.md` 2194 B，治理 `AGENTS.md` 1458 B，无错误。
- `pnpm test`：退出码 0，204 条通过（base 2、axios 71、ofetch 64、uni 67）。
- `node -p "Boolean(require('./package.json').scripts.check)"` 输出 `false`；`ls docs/*SNAPSHOT*.md` 列出三份。
- 工具：dc-harness 0.6.1；本机 Node 24.22.2、pnpm 12.15.0；另装有 Node 22.22.2。

## 事实清单与去向

旧文档里每条讲「现在是什么样」的事实。去向写法：`快照·能力` 等指 `docs/governance/modules/request/SNAPSHOT.md` 的对应节；`根 README·运行` 指根 `README.md`；`base/axios/ofetch/uni README` 指 `packages/<包>/README.md`；`决策 000N` 指 `docs/decisions/000N-*.md`；`进度单` 指本文件；`不成立` 后写依据。过程信息（批次号、核验日期、提交号、测试条数、验收经过）一律留在进度单，不另行逐条列出。

### A. 领域快照（旧版：技术 / 业务 / UX 三节）

| #   | 事实                                                                                                                    | 去向                                                                                                                                                                                |
| --- | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A1  | 文档头：核验日期，运行时依据某批次、发布配置依据某批次                                                                  | 进度单（过程信息）                                                                                                                                                                  |
| A2  | 公共入口为 base 与三个适配器的 `src/index.ts`，适配器重导出 base                                                        | 快照·结构                                                                                                                                                                           |
| A3  | 依赖单向指向 base                                                                                                       | 快照·结构；根规则 ⓗ                                                                                                                                                                 |
| A4  | RequestResult 含 code、data、message、`_raw`                                                                            | 快照·能力                                                                                                                                                                           |
| A5  | 成功结果可带 `_response={status,statusText,headers}`，不改变 `_raw` 形状                                                | 快照·能力；理由成决策 0003                                                                                                                                                          |
| A6  | RequestFailResult 含 code、message、isBusinessError，可选 httpStatus、retryable、outcome、fields、kind、requestId       | 快照·能力                                                                                                                                                                           |
| A7  | 业务错误可带 cause；Network 的 cause 是必有属性，未传入时值为 undefined                                                 | 快照·能力；理由成决策 0004                                                                                                                                                          |
| A8  | beforeError 可读这些字段，回传普通对象再包装后仍保留                                                                    | 快照·能力                                                                                                                                                                           |
| A9  | 非成功 HTTP 统一经 createHttpError；三个适配器各自的响应取值来源                                                        | 快照·能力                                                                                                                                                                           |
| A10 | 默认不调用解析器与业务 getter，返回 Network 错误、isBusinessError=false、code 为 HTTP 状态                              | 快照·能力；理由成决策 0001                                                                                                                                                          |
| A11 | 「保留 1.2.3 的行为」这一说法                                                                                           | 版本演变不搬；对比旧版的理由写进决策 0001                                                                                                                                           |
| A12 | 默认文案：Axios、ofetch 用 statusText（含空字符串），uni 用 errMsg，缺失时用状态码字符串                                | 快照·能力                                                                                                                                                                           |
| A13 | 显式配置 getErrorFromResponse 后复用调用方 getter 取码与文案；retryable/outcome/fields 为附加信息；requestId 取包体根上 | 快照·能力                                                                                                                                                                           |
| A14 | 显式解析取不到业务码或抛错时按 HTTP 状态兜底，文案为 statusText 或 `HTTP <status>`                                      | 快照·能力                                                                                                                                                                           |
| A15 | 四包公开入口都导出标准解析器                                                                                            | 快照·能力；四包 README·能力                                                                                                                                                         |
| A16 | kind 三个取值的含义                                                                                                     | 快照·能力                                                                                                                                                                           |
| A17 | 取得业务码时 isBusinessError=true，HTTP 兜底与网络错误为 false                                                          | 快照·能力                                                                                                                                                                           |
| A18 | 无响应错误不带 httpStatus                                                                                               | 快照·能力                                                                                                                                                                           |
| A19 | uni `request:fail timeout` 归为超时；ofetch 已收到响应时优先于离线状态；两者与开关无关                                  | 快照·能力；理由成决策 0002                                                                                                                                                          |
| A20 | Request 合并全局与单次 uiConfig、cacheConfig，再调用 issue                                                              | 快照·能力                                                                                                                                                                           |
| A21 | beforeError 可返回 reload，或新错误与是否提示                                                                           | 快照·能力                                                                                                                                                                           |
| A22 | 缓存读写由注入函数完成                                                                                                  | 快照·能力                                                                                                                                                                           |
| A23 | retryable 不触发重试                                                                                                    | 快照·能力                                                                                                                                                                           |
| A24 | 测试用 Vitest、MSW；uni 用 mock-uni-env 与 jsdom                                                                        | 快照·运行                                                                                                                                                                           |
| A25 | 共用矩阵在 `tests/standard-error-contract.ts`（显式开启）与 `tests/default-error-contract.ts`（默认）                   | 快照·结构                                                                                                                                                                           |
| A26 | 测试条数（204 条，按包分列）                                                                                            | 进度单（改前基线）                                                                                                                                                                  |
| A27 | 用旧源码实跑对照默认矩阵                                                                                                | 进度单（验收经过，不搬）                                                                                                                                                            |
| A28 | base 标准解析器另由 Axios 套件通过公开入口验证                                                                          | 快照·运行                                                                                                                                                                           |
| A29 | 四包 tsc、ESLint、构建通过                                                                                              | 进度单（验收经过，不搬）                                                                                                                                                            |
| A30 | 发布：Lerna independent、pnpm、conventionalCommits                                                                      | 快照·结构（Lerna independent、pnpm workspace）；快照·运行（conventional commits）                                                                                                   |
| A31 | 发布配置来自某模板仓的碎片                                                                                              | 来源说明，不搬（过程信息，且点名仓外）                                                                                                                                              |
| A32 | 版本计算忽略 Markdown 与测试路径                                                                                        | 快照·运行                                                                                                                                                                           |
| A33 | workspace 排除 `uni_modules`                                                                                            | 快照·结构                                                                                                                                                                           |
| A34 | PR 合入 release 发稳定版，合入 prerelease 发 alpha                                                                      | 快照·运行；根 README·运行                                                                                                                                                           |
| A35 | Lerna 9.0.7；发布时用 npm 11.21.1                                                                                       | 快照·结构（Lerna）；快照·运行（npm）                                                                                                                                                |
| A36 | id-token: write 走 npm OIDC，不注入 NPM_TOKEN                                                                           | 快照·运行；理由成决策 0005                                                                                                                                                          |
| A37 | 发布单入口 `.github/workflows/oidc-release.yml`                                                                         | 快照·运行                                                                                                                                                                           |
| A38 | publish 拆成 version 与 from-package                                                                                    | 快照·运行；理由成决策 0006                                                                                                                                                          |
| A39 | 保留 `[skip ci]`、版本策略与 Git 回推                                                                                   | 快照·运行                                                                                                                                                                           |
| A40 | 可信发布者已登记并经预发、正式实发验证；配置已合并                                                                      | 「已登记、文件名不能随便改」进快照·运行与决策 0005；验证经过留归档                                                                                                                  |
| A41 | 正式发布由用户自行合入并授权                                                                                            | 快照·运行                                                                                                                                                                           |
| A42 | 传输无关的请求调用，无业务实体或持久状态                                                                                | 快照·能力                                                                                                                                                                           |
| A43 | 默认网络成功区间 200–299，可用列表或谓词覆盖                                                                            | 快照·能力                                                                                                                                                                           |
| A44 | 三个业务 getter 由调用方提供；默认业务成功码 [200]，可用谓词覆盖                                                        | 快照·能力                                                                                                                                                                           |
| A45 | HTTP 201 的成功包体业务码仍为 200                                                                                       | 快照·能力                                                                                                                                                                           |
| A46 | 标准失败包体：真实 4xx/5xx、根 code 为字符串业务码、error 承载 retryable/outcome/fields                                 | 快照·能力                                                                                                                                                                           |
| A47 | fields 中的定位不改写                                                                                                   | 快照·能力                                                                                                                                                                           |
| A48 | 恒 200 老后端按原业务成功条件工作，不调用解析器                                                                         | 快照·能力                                                                                                                                                                           |
| A49 | 鉴权、批准、重试、缓存策略由宿主负责；不给业务判定、不从 message 猜原因                                                 | 快照·能力                                                                                                                                                                           |
| A50 | 无产品 UI 面                                                                                                            | 快照·能力（「没有界面」）                                                                                                                                                           |
| A51 | 开发者以 createRequest 创建请求函数，用泛型指定数据类型，消费 Promise                                                   | 快照·能力                                                                                                                                                                           |
| A52 | showToast 由应用注入，uiConfig.errorToast 控制                                                                          | 快照·能力                                                                                                                                                                           |
| A53 | beforeError 可改变最终提示或重新请求                                                                                    | 快照·能力                                                                                                                                                                           |
| A54 | debug 参数输出阶段日志，枚举见 `debug.ts`                                                                               | 部分不成立：适配器读 `DEBUG`，base 传的是小写 `debug`（`packages/base/src/main.ts:137` 对 `packages/axios/src/main.ts:74` 等），网络阶段日志不输出；快照·能力按现状写，问题列入总结 |
| A55 | 四包 README 已说明默认兼容、开启方式、差异与字段                                                                        | 文档状态描述，不搬；README 本批重写                                                                                                                                                 |
| A56 | 测试用本机模拟传输，不代替真实网关、设备或宿主联调                                                                      | 快照·运行                                                                                                                                                                           |

### B. 治理目录总快照

| #   | 事实                                                                                 | 去向                                                        |
| --- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| B1  | 文档头核验日期                                                                       | 进度单（过程信息）                                          |
| B2  | request 领域摘要：公共运行时与三种适配                                               | 根 README·能力；总快照指向领域快照                          |
| B3  | 适配器 → base，适配器不互相导入                                                      | 快照·结构                                                   |
| B4  | 调用方给取值函数，传输层发请求，公共层管分发、缓存、错误钩子                         | 快照·结构                                                   |
| B5  | 「项目全貌见上一级三份快照」                                                         | 指针，目标已删，去掉                                        |
| B6  | 根 ESLint/Prettier 配置供四包继承；lint-staged 只匹配代码扩展名，Markdown 要单独检查 | 根 README·运行                                              |
| B7  | Vite 产出 ESM、CJS，vite-plugin-dts 产出声明                                         | 快照·结构；四包 README·结构                                 |
| B8  | Lerna、发布工作流、npm、OIDC 等（同 A35–A41）                                        | 同 A35–A41                                                  |
| B9  | 发布工作流用 Node 22、pnpm 10.33.0                                                   | 快照·运行                                                   |
| B10 | 发布版本、run、提交的指针                                                            | 进度单（过程信息）                                          |
| B11 | 鉴权、重试、提示、缓存后端由调用方或宿主承担；不提供业务判定                         | 同 A49                                                      |
| B12 | 日志为公共 debug 工具，缓存为注入接口；无数据库、部署或迁移                          | 快照·能力（缓存、日志、无数据库）；根 README·能力（无部署） |

### C. 项目级业务快照

| #   | 事实                                                                                                  | 去向                                                                                                           |
| --- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| C1  | 面向调用方开发者的请求 SDK，不承载业务实体                                                            | 根 README·能力；快照·能力                                                                                      |
| C2  | 调用者是用 Axios、ofetch、uni.request 的应用开发者；后端结构由调用方取值函数适配                      | 快照·能力                                                                                                      |
| C3  | 没有核验到终端用户规模                                                                                | 进度单（只说明「没有」，无现状内容）                                                                           |
| C4  | 核心流程：创建 → 配置 → 合并配置查缓存 → 适配器发请求 → 业务分发 → 返回或进错误钩子                   | 快照·结构（调用顺序）                                                                                          |
| C5  | 功能清单指针                                                                                          | 指针，去掉                                                                                                     |
| C6  | 业务成功由 businessSuccessCodeList 或 isSuccessBusinessCode 决定，后者优先；业务码为 number 或 string | 快照·能力                                                                                                      |
| C7  | 未发现 KPI 或服务等级定义                                                                             | 进度单（只说明「没有」）                                                                                       |
| C8  | 非 2xx 标准错误解析尚未实现                                                                           | 不成立：`packages/base/src/response-error.ts` 已有 `getErrorFromResponse`，三个适配器经 `createHttpError` 接通 |

### D. 项目级技术快照

| #   | 事实                                                                      | 去向                                                                             |
| --- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| D1  | 库由应用进程直接调用，底层交给传入的 Axios、ofetch 或环境里的 uni.request | 快照·结构                                                                        |
| D2  | 仓库没有服务部署文件                                                      | 根 README·能力（只发布 npm 包，没有服务部署）                                    |
| D3  | TypeScript、Vite、Vitest、vite-plugin-dts 的声明版本；engines Node >=18   | 快照·结构（各一行）；根 README·运行（Node）                                      |
| D4  | 「这些是声明范围不是实装版本」                                            | 写法说明，不搬；快照只写声明的当前版本                                           |
| D5  | pnpm workspace + Lerna monorepo；三个适配器按公开包名导入 base            | 根 README·结构；快照·结构                                                        |
| D6  | 包内部结构见 README 的 repo-map 段                                        | 不成立：repo-map 段并入各 README 的「结构」一节与快照·结构                       |
| D7  | 无数据库；缓存由 getKey/setCache/getCache 注入                            | 快照·能力                                                                        |
| D8  | 设计原则指针                                                              | 指针，去掉                                                                       |
| D9  | 仓内没有独立 ADR 目录                                                     | 不成立：本批建了 `docs/decisions/`                                               |
| D10 | isSuccessBusinessCode 收两个参数；成功结果有 `_raw`（原文带提交号）       | 快照·能力；提交号不搬                                                            |
| D11 | 各包 sideEffects 为 []，有 ESM、CJS、类型出口                             | 快照·结构                                                                        |
| D12 | 没有性能预算或覆盖率阈值                                                  | 进度单（只说明「没有」）                                                         |
| D13 | base 的 test 只 echo                                                      | 不成立：`packages/base/package.json` 的 test 为 `vitest`，改前基线实跑 base 2 条 |
| D14 | 适配器 test 是交互式 vitest，单次运行要加 `--run`                         | 根 README·运行                                                                   |
| D15 | uni 测试用 jsdom                                                          | 快照·运行                                                                        |
| D16 | 未锁定 packageManager 版本                                                | 根 README·运行                                                                   |
| D17 | 未发现标准错误字段的校验实现                                              | 快照·能力（只按类型取 retryable、outcome、fields，fields 元素原样保留）          |
| D18 | 开发入口指针；真实脚本在各包 package.json                                 | 根 README·运行                                                                   |
| D19 | Husky pre-commit 跑 lint-staged，commit-msg 跑 commitlint                 | 根 README·运行                                                                   |
| D20 | 横切关注点指针                                                            | 指针，去掉                                                                       |

### E. 项目级 UX 快照

| #   | 事实                                                           | 去向                                                                               |
| --- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| E1  | 没有产品界面；API 从 `src/index.ts` 导出；示例见各包 README    | 快照·能力；四包 README·运行（示例）                                                |
| E2  | 无色彩系统                                                     | 进度单（只说明「没有」）                                                           |
| E3  | 无字体系统                                                     | 进度单（只说明「没有」）                                                           |
| E4  | 包根 `index.html` 是开发调试宿主                               | 快照·结构                                                                          |
| E5  | 公开契约由 TypeScript 声明提供，入口见 package.json 的 exports | 快照·能力                                                                          |
| E6  | 开发者通过 createRequest、配置对象与 Promise 交互              | 同 A51                                                                             |
| E7  | 无图标资产                                                     | 进度单（只说明「没有」）                                                           |
| E8  | Toast 的可访问性由宿主 showToast 承担                          | 快照·能力                                                                          |
| E9  | 没有 API 文档生成或示例执行门禁                                | 快照·能力（没有单独生成的 API 文档）；示例执行门禁不存在，只说明「没有」，留进度单 |

### F. 根 README 与包 README

| #   | 事实                                                                                                                                     | 去向                                                                                                                                                                        |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F1  | 根 repo-map：四包目录各一行                                                                                                              | 根 README·能力、结构                                                                                                                                                        |
| F2  | base 定位：业务层请求处理，不实现底层网络                                                                                                | base README·能力                                                                                                                                                            |
| F3  | 不建议直接用 base，按场景用三个适配器；接其他传输时用 base                                                                               | base README·能力                                                                                                                                                            |
| F4  | 四包「标准错误与兼容配置」段（默认行为、开启一行配置、包体示例、字段、兜底、两项修复、恒 200、`_response`、createHttpError、各传输取值） | 开启配置与包体示例进四包 README·运行；接口一行进 README·能力；细节进快照·能力；版本对比进决策 0001、0002                                                                    |
| F5  | base「测试策略」：base 靠适配器间接测试                                                                                                  | 不成立：base 有自己的 `src/__tests__/error.spec.ts`；测试分布进快照·运行                                                                                                    |
| F6  | 核心特性：统一流程、统一结构、自动状态码处理、统一错误、可预测                                                                           | 四包 README·能力                                                                                                                                                            |
| F7  | 核心特性「支持请求失败后的自动重试」                                                                                                     | 不成立：没有自动重试，只有 beforeError 返回 reload 时重发（`packages/base/src/main.ts`）；README 改写为后者                                                                 |
| F8  | 核心特性：缓存支持、调试支持                                                                                                             | 四包 README·能力；调试见 A54                                                                                                                                                |
| F9  | 可用实现：三个适配器                                                                                                                     | base README·能力                                                                                                                                                            |
| F10 | 安装命令（适配器需同时装 axios / ofetch；uni 依赖 uni-app 环境）                                                                         | 四包 README·运行                                                                                                                                                            |
| F11 | base 的 issue 必选，返回统一格式；IssueConfig 含 BASE_PATH、TIMEOUT                                                                      | base README·运行；快照·能力                                                                                                                                                 |
| F12 | issue 抛出的错误最终被包成 RequestFailResult                                                                                             | 快照·能力（非本库错误类按 isBusinessError 包装）                                                                                                                            |
| F13 | 默认值：timeout 默认 1000ms                                                                                                              | 不成立：`Options.timeout` 必填，无默认值（`packages/base/src/types.ts`）                                                                                                    |
| F14 | 默认值：beforeRequest 原样返回；isSuccessNetworkCode 为 200–299；uiConfig.errorToast 为 true                                             | 快照·能力（前两项属适配器）                                                                                                                                                 |
| F15 | 合并：单次请求配置覆盖全局（timeout）；UI 与缓存配置单次覆盖全局                                                                         | 快照·能力                                                                                                                                                                   |
| F16 | 合并：headers 与全局合并                                                                                                                 | 不成立：base 不合并 headers；全局 headers 只在 axios、ofetch 的 instanceCreateConfig 里，由传输库自己合并                                                                   |
| F17 | 合并：拦截器按顺序执行、全局先执行                                                                                                       | 不成立：只有一个 beforeRequest，没有拦截器链（三个适配器 `src/main.ts`）                                                                                                    |
| F18 | 缓存示例把 getKey/setCache/getCache 放进 cacheConfig，并在顶层写 useCache                                                                | 不成立：函数放 `cache`，开关是 `cacheConfig.useCache`（`packages/base/src/types.ts`）                                                                                       |
| F19 | 缓存键默认用 URL 与参数生成                                                                                                              | 不成立：没有默认键，getKey 由调用方提供（`packages/base/src/cache.ts`）                                                                                                     |
| F20 | setCache 只在业务成功时调用；getCache 返回 undefined 表示无缓存；单次配置优先                                                            | 快照·能力                                                                                                                                                                   |
| F21 | base createRequest 返回请求函数；参数含 beforeResponse                                                                                   | 不成立：base 的 createRequest 返回 Request 实例（用其 request 方法），没有 beforeResponse（`packages/base/src/main.ts`、`types.ts`）；适配器的 createRequest 才返回请求函数 |
| F22 | base 使用示例不传 issue                                                                                                                  | 不成立：issue 必选；示例重写                                                                                                                                                |
| F23 | 最佳实践（错误处理、拦截、缓存建议）                                                                                                     | 建议不是现状，不搬                                                                                                                                                          |
| F24 | 开发命令 pnpm install/dev/build/test                                                                                                     | 根 README·运行                                                                                                                                                              |
| F25 | 许可证 MIT                                                                                                                               | 四包 README·运行                                                                                                                                                            |
| F26 | 包 repo-map：src/、`__tests__`、package.json、vite.config.ts、tsconfig.json、index.html                                                  | 快照·结构（src 文件分工、`__tests__`、index.html）；package.json、vite.config.ts、tsconfig.json 是通用工程文件，不再逐个列                                                  |
| F27 | axios：必须传入 axios；getter 接收 AxiosResponse；失败响应取 status/statusText/data                                                      | axios README·运行；快照·能力                                                                                                                                                |
| F28 | axios 高级示例把 `axios.create()` 得到的实例传给 `axios` 参数                                                                            | 不成立：参数类型是 AxiosStatic，内部要调用 `axios.create` 与 `axios.isAxiosError`（`packages/axios/src/main.ts`）；示例改为传 axios，自定义项放 instanceCreateConfig        |
| F29 | ofetch：传入 Fetch（兼容 nuxt）；getter 直接收包体，成功 `_raw` 是包体；失败响应取 status/statusText/\_data                              | ofetch README·能力、运行；快照·能力                                                                                                                                         |
| F30 | ofetch 高级示例用 `ofetch: ofetchInstance`                                                                                               | 不成立：参数名是 `Fetch`（`packages/ofetch/src/main.ts`）                                                                                                                   |
| F31 | uni：getter 接收含 data 的响应对象；失败取 statusCode/data，statusText 传空                                                              | uni README·运行；快照·能力                                                                                                                                                  |
| F32 | instanceCreateConfig、networkSuccessCodeList、showToast、uiConfig、cacheConfig、cache 等配置项                                           | 四包 README·能力（每项一行）                                                                                                                                                |

### 抽查：新领域快照里的 10 条对外行为

| #   | 快照里的句子（摘要）                                              | 依据                                                                                                                         | 结果 |
| --- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 网络成功默认是 HTTP 200–299                                       | `packages/axios/src/main.ts:29-33`（ofetch、uni 同写法）；`tests/default-error-contract.ts:70` 的 201 成功用例               | 相符 |
| 2   | 业务成功默认看业务码是否在 `[200]` 中                             | `packages/base/src/utils.ts:25`                                                                                              | 相符 |
| 3   | HTTP 201 包体业务码为 200 时成功；`_response` 可读 Location       | `tests/standard-error-contract.ts:35-54`                                                                                     | 相符 |
| 4   | 默认不调用业务取值方法；默认结果为网络错误、`code` 为 HTTP 状态码 | `tests/default-error-contract.ts:96-121`（getterCalls 为 0）；`packages/base/src/response-error.ts`                          | 相符 |
| 5   | uni 默认文案用 `errMsg`，为 undefined 时用状态码字符串            | `tests/default-error-contract.ts:123-136`（空字符串照用）；`packages/uni/src/main.ts` 里 `errMsg` 的默认值为状态码模板字符串 | 相符 |
| 6   | 取得业务码时为业务错误、`kind` 仍为 `http`；业务码 200 也拒绝     | `tests/standard-error-contract.ts:57-128`、`:158-168`                                                                        | 相符 |
| 7   | 解析器返回 undefined 或抛错时按 HTTP 状态兜底                     | `tests/standard-error-contract.ts:189-203`                                                                                   | 相符 |
| 8   | 开启后的兜底文案依次为解析器文案、statusText、`HTTP <status>`     | `tests/standard-error-contract.ts:137-157`；`packages/base/src/response-error.ts`                                            | 相符 |
| 9   | 附加字段只收合法类型；文案方法抛错仍保留业务码                    | `packages/axios/src/__tests__/response-parser.spec.ts:25-56`                                                                 | 相符 |
| 10  | 无响应的错误不带 `httpStatus`，原始错误放在 `cause`               | `tests/standard-error-contract.ts:243-268`                                                                                   | 相符 |

另核对（不计入 10 条）：`beforeError` 返回 reload 时重发（`packages/axios/src/__tests__/index.spec.ts:308` 与 `server.ts` 的 FAIL_RELOAD，请求两次）；`uiConfig.errorToast=false` 与未配置 `showToast` 时不提示（同文件 `:235-290`）。没有对不上的句子，文档未因抽查改动。

### 改后检查（条目 lr3n7d）

- 现状文档形状检查：退出码 0，「现状文档 2 份，形状检查通过」（改前 7 处不合格）。
- 领域快照二级标题恰好为 `## 能力`、`## 结构`、`## 运行`。
- `ls docs/*SNAPSHOT*.md`：无匹配，退出码 1；`git grep` 三个文件名，归档与本批目录以外无结果。
- 四包 README 里的 TypeScript 示例（含基础、完整配置、开启标准解析）放进各包临时目录，用各包 tsconfig 跑 `tsc --noEmit` 全部退出码 0；临时目录已删除。
- `pnpm exec prettier --check <本条改动的文档>`：退出码 0。
- `dc-harness lists --dir docs/governance` 后 `check` 与 `lists --check` 退出码 0；`instructions` 退出码 0、无错误，根 `AGENTS.md` 2194 B → 2367 B（换成现行入口段落所致），治理 `AGENTS.md` 1458 B → 1470 B，均远低于 16384 / 8192 B 预算。
- `pnpm test`：退出码 0，204 条通过（base 2、axios 71、ofetch 64、uni 67）。

### 改后检查（条目 q8c4tw）

- `node -p "Boolean(require('./package.json').scripts.check)"`：改前 `false`，改后 `true`。
- 工作副本 `pnpm check`：退出码 0；ESLint、Prettier 通过，四包构建成功，204 条测试通过，本机约 9 秒。
- 全新克隆（scratchpad 下新建目录 `git clone` 本仓 fad69a3，无 node_modules、无构建产物；Node 22.22.2、pnpm 10.33.0，pnpm store 指向新建的空目录），照工作流逐条执行：
  - `pnpm install --frozen-lockfile`：退出码 0，23.3 秒；postinstall 对锁文件跑 Prettier 后工作区无改动；pnpm 10 提示忽略了 core-js、esbuild、msw、nx 的安装脚本，不影响后续步骤。
  - `pnpm licenses list --prod`：退出码 0，列出 lodash.assign、lodash.curry、lodash.get、lodash.omit，均为 MIT。
  - `pnpm check`：退出码 0，32.7 秒；四包构建成功，测试 base 2、axios 71、ofetch 64、uni 67 全部通过。
- 工作流 YAML：用仓内已装的 js-yaml 4 解析成功，触发条件与 6 个步骤名与预期一致。
- `git diff --stat 73cd3da HEAD -- .github` 只有 `check.yml`；发版工作流、锁文件、各包 package.json、lerna.json 无改动。
- 领域表全量命令、根规则命令表、根 README、领域快照「运行」与开发流程「本仓补充」都改成 `pnpm check`。
- 云端运行未验证：工作流要推送后才会跑。

## 已定事项

（无：用户下单时说明全程无人值守、不要停下来问）

## 自定事项

- ⓐ 包 README 写多深：规则写 README 只到「命令或接口各一行」、行为细节只在领域快照；文档落点表又说对外发布的库的使用文档放包 README。本仓按两者折中：包 README 保留接口、配置项各一行和安装、配置示例，行为细节（兜底规则、错误码、边界）只写在领域快照，包 README 留一句链接过去。写进了 `DEVELOPMENT.md` 的「本仓补充」。要改回只列接口，删掉示例段即可。
- ⓑ 包 README 的链接指向 `docs/governance/` 下的领域快照（相对路径）。npm 页面是否把相对链接解析到 GitHub 未验证；现有 README 早就用相对链接互指，按同一方式处理。
- ⓒ 在要改的 README 里顺手改掉的事实错误（都能对照代码核实，不改行为）：base 的 `timeout 默认 1000ms`、`返回一个请求函数`、`beforeResponse`、headers 合并、拦截器链、缓存示例把函数放进 `cacheConfig`、缓存键有默认值、「自动重试」、base 只靠间接测试；axios 示例把 `axios.create()` 的实例传给 `axios`；ofetch 示例的参数名写成 `ofetch`。依据见事实清单 F5、F7、F13、F16–F19、F21、F22、F28、F30。
- ⓓ 根 `README.md` 与各包 README 的 `repo-map` 自动维护段已并入「结构」一节，标记一并去掉；根规则里的 `repo-setup` 标记和「repo-map 段是目录导航」一句同步改掉。若有人重跑当初的初始化脚本，它可能再插回这一段。
- ⓔ 治理目录根上的初始化记录 `PROGRESS.md` 是过程记录，但不在 `archive/` 里，其中一处按文件名列出了三份项目级快照。为满足「归档以外没有地方指向它们」，只把这一处文件名改成描述，没有移动或改写这份记录的其他内容。
- ⓕ 决策记录是补记：决定本身早于本批，记录日期写 2026-12-01 并注明「此处补记」。选了 6 条仍在约束实现的理由：标准解析默认关闭、保留两处传输层修复、`_response` 不改 `_raw`、Network 的 `cause` 必有、OIDC 可信发布、Lerna 发布拆两步。四包合为一个平台领域的理由已在 `MODULES.md`，没有重复写。
- ⓖ 领域快照写了 `debug` 现状：适配器网络阶段的日志不打印（键名 `DEBUG` 与 `debug` 不一致）。这是按代码写现状，没有改代码；问题列进总结。
- ⓘ `check` 里「本仓已有的检查」取提交钩子 lint-staged 用的 ESLint 与 Prettier，范围是全仓代码文件（`**/*.{ts,js,cjs,mjs,vue,jsx,tsx}`，与钩子的扩展名一致）并单列为 `pnpm lint`。没有放进去的：全仓 Prettier（会因 6 个不归本批的存量文件失败：根 CHANGELOG、一份归档进度单、四个 `index.html`）；`tsc --noEmit`（仓里没有这个脚本，以往只在批次里手动跑）；`dc-harness` 治理检查（外部工具，不是本仓依赖，干净机器上没有）。要加时在 `check` 里追加即可。
- ⓙ `check` 的顺序是 lint → 构建 → 测试：适配器测试解析到的是 base 的构建产物，全新克隆里不先构建测试会失败。
- ⓚ Node 22、pnpm 10.33.0 取自发版工作流 `oidc-release.yml` 的 `env`（锁文件也由 pnpm 10.33.0 生成）；本机默认是 Node 24、pnpm 12.15，没有采用。
- ⓛ 路径过滤用 `paths-ignore: "**/*.md"`：文档、根规则、治理文件都是 Markdown；`.eslintrc.json`、`.prettierrc.cjs` 等配置改动仍会触发。
- ⓜ 工作流在「装环境、装依赖、调 check」与许可证一步之外，加了 `permissions: contents: read` 与按分支取消旧运行的 `concurrency`，它们不是步骤，删掉不影响功能。许可证一步用 `continue-on-error: true`。
- ⓗ 领域快照里的依赖写声明的版本范围（如 `^5.2.2`），不写锁文件里实装的版本；Lerna 写精确的 `9.0.7`（根 package.json 就是精确版本）。

## 总结

### 做成的

- lr3n7d 现状文档 3.0 试改，提交 28a6d02：领域快照改为能力、结构、运行三节；三份项目级快照的事实归位后删除，总快照缩成指向；根与四包 README 按三节重写；补记 6 条决策记录；开发流程、根规则入口、治理规则里讲快照的一句换成现行写法。形状检查 7 处 → 0；抽查 10 条全部相符；`pnpm test` 204 条通过；治理检查两条退出码 0；指令预算无错误。
- q8c4tw 自动测试流水线，提交 fad69a3：根 `package.json` 加 `lint`、`check`；新增 `.github/workflows/check.yml`。工作副本与全新克隆里 `pnpm check` 都退出码 0；工作流 YAML 可解析；发版工作流未改。
- 收尾提交（本进度单归档所在的提交）：回填结果，删除条目文件，批次归档，重生成清单。

### 等你做的动作

- 推送 master。`check` 工作流要推送后才会在云端第一次运行，跑完看一眼结果；本批只做了本机与全新克隆的验证。

### 供你知道的

试改反馈（用来决定别的仓怎么改）：

- 最费劲的一步：给旧文档列事实清单并逐条判断是否仍成立。三份项目级快照多是「没有什么」与指针，真正花时间的是包 README：base 的示例与默认值、缓存写法、axios 与 ofetch 的高级示例都和代码不符，只能逐条对源码与测试核实（共 100 多条事实，见上表）。
- 规定里不够用或有歧义的句子：
  - 「`README.md` 只写到命令或接口、每项一行，行为细节只写在领域快照」与文档落点表「对外发布的库，使用文档放包 README」冲突；npm 用户看不到治理目录。本仓折中做法见自定事项 ⓐ，建议规定里写明发布包 README 的例外。
  - 「治理工具要读的内容」没有列举；本仓总快照没有缺口表，只能推断为空。
  - 领域快照模板没说「能力」下能不能分三级标题；本仓能力有 60 多条，不分组没法读。达标标准只约束二级标题，所以分了组。
  - 「依赖的外部包只写当前版本」没说是声明范围还是锁文件实装版本。
  - 迁移指引没说补记历史决定时决策记录的日期怎么写（见自定事项 ⓕ）。
  - 「一行一件事」加上「一行不出现多个版本号」的形状检查，迫使对等依赖拆成三行；如果本意只是禁止写版本演变，检查会误伤。
  - 迁移指引没提旧初始化留下的根规则「目录导航（repo-map）」段与 README 里的自动维护段怎么处理（本批并入「结构」，见自定事项 ⓓ）。
- 找不到合适去处的内容：
  - 只说「没有」的事实（无 KPI、无色彩字体图标、无覆盖率阈值、无示例执行门禁）：现状文档里写了是噪音，删了又像丢了事实，只好留在进度单。
  - 给发布包用户的「与旧版的已知差异」（如默认行为与 1.2.3 的两处不同）：「只写现在」不让写进 README，变更日志由提交标题生成、不含提交正文，最后只能放决策记录，而 npm 用户读不到。
  - 治理目录根上的初始化记录 `PROGRESS.md`：是过程记录却不在 `archive/`，3.0 没说它该去哪（本批只改了其中一处文件名，见自定事项 ⓔ）。

其余（不处理也不影响本批结果）：

- 代码问题：适配器从 `issue` 配置里读 `DEBUG`，base 传的是小写 `debug`（`packages/base/src/main.ts:137`；`packages/axios/src/main.ts:74`、`packages/ofetch/src/main.ts:93`、`packages/uni/src/main.ts:47`），所以 `request(config, true)` 不打印网络阶段日志，且小写 `debug: true` 会混进传给 axios、uni.request 的配置。没有改代码，领域快照按现状写。
- `packages/axios/src/__tests__/cause-type.ts` 只在跑 `tsc --noEmit` 时生效，`pnpm check` 不含类型检查。
- 根 `AGENTS.md` 从 2194 B 变为 2367 B（换成现行入口段落），治理 `AGENTS.md` 从 1458 B 变为 1470 B；`dc-harness instructions` 两次都无错误。
- 全仓 `prettier --check .` 有 6 个存量文件不过（根 CHANGELOG、一份归档进度单、四个 `index.html`），本批没碰。
- 治理 `README.md` 的「生成器边界」一节写的是 dc-harness 0.3.0，本机现为 0.6.1；未改。
- `paths-ignore` 跳过的提交在 GitHub 上不会产生 `check` 状态；若以后把 `check` 设为合并请求的必需检查，只改 Markdown 的合并请求会一直等待，届时要换成在任务里判断路径。
- 包 README 链到领域快照用的是相对路径；npm 页面会不会解析到 GitHub 没有验证。
