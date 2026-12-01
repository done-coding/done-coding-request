---
id: q8c4tw
title: 加一条自动跑测试的流水线
modules: [request]
created: 2026-12-01
parent: ""
---

# 加一条自动跑测试的流水线

目标：根 `package.json` 加 `check`（本仓已有的检查 + `pnpm test` + 构建，干净机器能跑完）；新增独立工作流，推送到 master 与合并请求时按锁文件装依赖后调 `pnpm check`，另列出随包发布依赖的许可证（只打印）；只改文档与规则的提交用路径过滤跳过；不动发版工作流。

为什么：提交检查只查格式、流水线只管发版，写好的用例没有东西自动去跑。

达标标准：

- `node -p "Boolean(require('./package.json').scripts.check)"` 输出 `true`，`pnpm check` 退出码 0。
- 全新临时目录克隆本仓，照工作流命令逐条执行（装依赖、`pnpm check`）都成功。
- 工作流 YAML 能被解析；`git diff --stat` 里没有发版工作流。
- 领域表与命令表里的全量命令改成 `pnpm check`。
