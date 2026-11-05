---
id: o5mvzb
title: Lerna 9 与 npm OIDC 发布认证迁移
modules: [request]
created: 2026-11-02
source: 用户本会话明确要求仅升级 Lerna 与 npm 2FA / OIDC 配置
after: ""
---

# npm OIDC 发布迁移进度

> 文档定位：记录 · 仅覆盖本批最小配置改造、npm 信任配置与验证，不扩展 CI 功能。

## 目标与边界

在 chore/npm-oidc-publishing 分支（基线 3556820）实施。功能配置仅改根 package.json、pnpm-lock.yaml 和发布工作流，两个工作流合并为单入口 oidc-release.yml；Lerna 固定 9.0.7，runner 安装 npm 11.21.1，增加 id-token: write，去掉 NODE_AUTH_TOKEN 的 NPM_TOKEN 注入。

实际发包仅获授权 alpha；正式包必须取得用户明确授权，不触发 release 发布。push 每次另行授权。

保留 Node 22、pnpm 10.33.0、[skip ci]、MR closed + merged 入口、现有测试、版本策略、并发和 Git 回推逻辑、RELEASE_GITHUB_TOKEN。无新增 action、业务脚本、测试脚本或 job。Lerna 沿用 MIT 许可；不新增项目直接依赖。

四个 request 包各配置一个可信发布者：GitHub owner done-coding、repo done-coding-request，文件名 oidc-release.yml，Environment 留空，允许直接发布。先查再补，不删除既有信任或 Secret，不更改包级 2FA 策略。

共享骨架独占：package.json、pnpm-lock.yaml、.github/workflows/oidc-release.yml。治理只记录本批及更新受影响技术快照和生成清单。

## 完成标准

ⓐ 功能文件仅含上述范围变更，lerna.json、成员包版本与测试不变；packages/base/src/index.ts 仅加一行注释，作为触发 alpha 发布所需的包内改动。
ⓑ 固定 pnpm 生成锁文件，核对除 Lerna 外的 workspace 直接依赖未变；安装与四包构建检查通过，沿用既有测试命令，不新增测试。
ⓒ oidc-release.yml 与 test 仓云端已验证版本一致，YAML 与 Bash 语法检查通过；MR 入口、版本命令和回推保持，并发按目标分支隔离。
ⓓ 四条信任配置精确匹配并记录返回 ID；未使用正常 2FA 完成前不声称写入成功。
ⓔ 本地提交、治理 / 指令 / 格式检查通过；push 逐次单独授权，未实跑的 MR 发布明确保留未验证边界。

## 执行进度

- 已核对分支干净、基线 3556820、Node 22.22.2；原安装 Lerna 7.4.2，pnpm 锁定执行器 10.33.0，沿用既有 store。
- 临时 npm CLI whoami 返回 justsosu，不改全局 npm 配置。
- 已修改 package.json、pnpm-lock.yaml 与两个发布工作流；固定 pnpm 10.33.0 完成依赖更新，离线 frozen-lockfile 安装退出 0。
- 安装后 Lerna 为 9.0.7，lerna ls 正确识别四个 1.3.0 成员包；只读命令第一次在沙箱内被 Nx 缓存权限拦截，授权执行后退出 0。
- pnpm -r build 四包构建退出 0；pnpm -r test --run 退出 0，Axios 71、ofetch 64、uni 67，共 202 项；base 脚本只 echo，未计为独立单测。
- 使用现有 js-yaml 核对 YAML，逐段 Bash -n 通过。移除本次三个认证差异后，工作流对象与基线完全相同；锁文件 importers 除根 Lerna 项外深比较相同；源码、成员包版本及 lerna.json 未改。
- npm trust list 要求正常浏览器 2FA，已在日常 Chrome 唤起；等待用户完成，不使用恢复码。尚未取得八条信任的回读结果。

- Lerna run build 最终在临时 PATH 固定 pnpm 10.33.0 后退出 0，四包构建通过。本机全局新版 pnpm 的自动依赖检查曾触发重装，已停止该次检查，并以 pnpm 10.33.0 + frozen-lockfile + offline 恢复；未更改全局或项目 pnpm 配置。该环境排障不要求修改现有 CI。
- 最终恢复后的现有测试再次退出 0：Axios 71、ofetch 64、uni 67。Prettier、治理清单、治理 check、instructions 检查通过。
- 首次 npm 管理接口双配置 POST 返回 E400，尚未产生信任记录；改为与官方 CLI 一致的每次单条配置请求，继续核验，不把尝试记作成功。
- 本次 npm 管理操作复用已安装 npm 11.21.1 的官方 @npmcli/config、npm-profile、npm-registry-fetch 模块及 npm trust 相同接口；短期权限仅存内存，先读后补并回读，不写凭据进仓。管理接口请求返回 E400 / EOTP 后停止使用该临时 API 工具，改用官方 trust CLI；没有把失败尝试视为配置成功。CLI 源码为既有 npm 依赖，未引入项目依赖或复制进仓。
- 官方依据：[npm Trusted publishing](https://docs.npmjs.com/trusted-publishers/) 与 [Lerna OIDC](https://lerna.js.org/docs/recipes/oidc-trusted-publishing)。实际账号与信任结果以管理接口回读为准。

## 单入口改造（2026-11-04）

test 仓已在云端跑通单入口预发与同分支正式（runs 41832775456、41833071453）。用户决定把该工作流移植到本仓，替换两个工作流，只保留 Lerna 升级、npm token 切 OIDC、双工作流合并三类改动。上文八条信任的计划作废；已写入的 request-base / prerelease-publish.yml 信任（67700897-8566-4aef-a3ed-f4432b647447）保留不动。

- 本地验证：四包构建通过；axios 71、ofetch 64、uni 67 共 202 项测试通过；bare 仓 + 专用临时 verdaccio 执行工作流第 6～11 步的真实脚本，预发四包 1.3.1-alpha.0、正式四包 1.3.1，内部依赖与三分支同步符合预期。第 1～5 步与真实 OIDC 未在本地覆盖。
- 未完成：push；四包登记 oidc-release.yml 信任；云端 alpha 实发。正式发布须用户明确授权。

## 快照替换记录

本批替换旧快照中发布配置仅为模板对齐、没有本批安装/测试/构建的说明；旧事实及操作边界固定保留在 git 基线 3556820 的对应快照和 archive/t8el29-release-template-alignment/PROGRESS.md。新的当前事实注明仅位于本地分支，未推送或实跑 request 的 OIDC MR 发布；历史运行时验证不重新宣称。

## 验证与交付

- 实施提交：218c1c0（chore(release): migrate npm publishing to OIDC），位于 chore/npm-oidc-publishing；提交钩子退出 0。未 push。
- request-base 的 prerelease-publish.yml 已由官方 npm trust github CLI 添加，返回 ID 67700897-8566-4aef-a3ed-f4432b647447，repo done-coding/done-coding-request，权限含 createPackage；完整八条回读仍进行中。
- 当前阻塞：官方 trust CLI 批次在 request-base 的 release-publish.yml 写入前等待正常 2FA；Chrome 实际前台标题为 npm | Security Key。已提示用户完成安全密钥/通行密钥验证；未用恢复码，未把浏览器等待视为成功。CLI 后续仍按先查后补和回读执行。
- 批次尚未收口；npm 管理认证与远端发布验证不能由本地构建替代。当前未发布任何新版本；后续仅允许 alpha，正式包需明确授权。


## 最终结果与批次收口（2026-11-05）

本节为最终状态；上文目标、执行过程与当时的阻塞原样保留。其中“本地分支”“未 push”“未完成信任登记”“未发布”“远端未验证”及“正式发布尚待授权”均为阶段性记录，不再表示当前状态。

ⓐ 事实来源：2026-11-05 核验时的 npm 回读与 git 回读；另以本地 git 日志、远端跟踪分支、成员包清单及工作流文件交叉核对。PR #4 已合并（32e6208），master / prerelease / release 均在 957961c；fetch 后 origin 跟踪分支一致。
ⓑ GitHub Actions runs 41840534411、41841245775 均成功；四个 @done-coding/request-* 包已在 npm 发布，latest 为 1.3.1，alpha 为 1.3.1-alpha.0。run 结果来自发布当时的核验。
ⓒ 实际发布工作流为 .github/workflows/oidc-release.yml。可信发布者由用户登记并经实发验证；正式发布由用户自行合入，属于用户授权。此前 CLI 等待 2FA、八条信任计划及旧工作流信任的过程记录不再构成当前阻塞，不推断或补造新的信任 ID。
ⓓ 实施结果以 PR #4 的 32e6208 和发布提交 957961c 为交付依据；早期 218c1c0 仅作历史实施记录。未遗留本批功能待办，无需回池。本次只进行治理文档与快照收口，不发版。

### 本次快照替换与历史落点

- docs/TECH_SNAPSHOT.md：去除 Lerna 仅在本地分支及远端 OIDC MR 实发未验证的旧说明；安装、测试与构建的阶段性结果改为指向本记录，不在当前快照手写易变测试数量。
- docs/governance/SNAPSHOT.md：发布配置从本地改造更新为已合并、可信发布者已登记且预发与正式实发验证通过，具体版本、run 与提交以本记录为准。
- docs/governance/modules/request/SNAPSHOT.md：去除本地分支、成员包仍为旧版及未推送/未实发的旧说明，保留当前配置与行为；本批测试数量及发布版本转由本记录承载。
- 被替换的快照原文固定保存在 git 957961c 的上述路径；既有过程保留在本文件前文，前批历史仍在 docs/governance/archive/t8el29-release-template-alignment/PROGRESS.md。业务与 UX 快照、指令文档没有本批过期发布事实，保持不变。
- 批次从 docs/governance/schedule/o5mvzb-npm-oidc-publishing/ 移到 docs/governance/archive/o5mvzb-npm-oidc-publishing/，归档仅保留 PROGRESS.md；清单由 dc-harness 生成，快照与归档同一笔提交。

### 收口检查（2026-11-05）

dc-harness lists、dc-harness check 通过。本批只改文档，未重跑构建和测试。
