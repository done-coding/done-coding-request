---
id: nezn1g
title: 补许可证文件：仓根一份，四个包发布时各带一份
modules: [request]
created: 2026-12-01
parent: ""
---

# 补许可证文件

目标：仓根加 MIT 许可证文件，四个对外发布的包目录各一份，版权人与年份取包描述里的作者与首次发布年份。

为什么：四个包在 package.json 里声明 MIT，但仓根与包目录都没有许可证文件。

达标标准：四个包各自打包（`npm pack --dry-run`）列出的文件里有 `LICENSE`。
