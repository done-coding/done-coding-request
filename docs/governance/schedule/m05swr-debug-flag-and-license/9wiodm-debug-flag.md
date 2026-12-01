---
id: 9wiodm
title: 修调试开关：网络阶段日志打印，开关不传给底层请求库
modules: [request]
created: 2026-12-01
parent: ""
---

# 修调试开关

目标：`request(config, true)` 时适配器的网络阶段日志能打印；调试开关不再混进传给 axios、ofetch、uni.request 的配置；对外调用方式不变。领域快照与包 README 里「调试日志不打印」的现状描述相应改掉。

为什么：适配器读 `DEBUG`，base 传的是小写 `debug`。

达标标准：新增用例修复前失败、修复后通过，覆盖「开启调试时打印」与「调试开关不出现在传给底层请求库的配置里」，三个适配器都覆盖；`pnpm check` 退出码 0 且通过条数不少于 204；形状检查通过。
