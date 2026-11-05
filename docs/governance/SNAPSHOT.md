# 治理组合快照

> 文档定位：快照 · 适用于本仓领域组合；运行时核验：2026-10-29；发布配置核验：2026-11-05。

## 领域摘要

- [request](modules/request/SNAPSHOT.md)：公共请求运行时与 Axios、ofetch、uni.request 三种适配，代码归属见 MODULES.md。

## 依赖与契约

包依赖方向为三个适配器 → base；适配器不相互导入。调用方负责传入响应提取函数，传输层负责发起请求，公共层负责结果分发、缓存与错误钩子。
公共类型细节见领域快照；项目全貌见上一级三份快照，不在此重列清单声明版本。

## 全局技术基线

- 根 ESLint / Prettier 配置供四包继承；lint-staged 仅匹配代码扩展名，Markdown 须独立检查。
- Vite 为库产出 ESM、CJS，vite-plugin-dts 产出声明；Lerna 固定为 9.0.7，发布使用单入口 .github/workflows/oidc-release.yml（MR 合入 prerelease / release 时按目标分支发布），采用 npm 11.21.1 与 id-token: write，publish 拆为 version 与 from-package，不注入 NPM_TOKEN；保留 Node 22、pnpm 10.33.0、[skip ci] 和 Git 回推逻辑。配置已合并，npm 可信发布者由用户登记，alpha 与正式 OIDC 实发均已验证；正式发布由用户自行合入并授权。具体发布版本、run、提交及核验来源见 [批次 o5mvzb 最终记录](archive/o5mvzb-npm-oidc-publishing/PROGRESS.md#最终结果与批次收口2026-11-05)。
- 鉴权、重试策略、提示渲染及缓存后端由调用方配置或宿主承担；当前实现不提供业务领域 verdict。
- 日志为公共 debug 工具，缓存为注入接口；无数据库、部署或迁移约束。
