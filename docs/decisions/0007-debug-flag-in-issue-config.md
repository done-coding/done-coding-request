# 0007 调试开关以 `DEBUG` 传给 issue，同时保留小写 `debug`

- 状态：生效
- 记录日期：2026-12-01

## 背景

`request(apiConfig, debug)` 的调试开关由 base 放进传给 `issue` 的配置。类型 `IssueConfig` 声明的是 `DEBUG`，三个适配器也读 `DEBUG`，但 base 实际放的是小写 `debug`。结果是适配器里网络阶段的日志从不打印，而小写 `debug` 被当作普通选项交给了 axios、ofetch 与 uni.request，以及各适配器的 `beforeRequest`。

## 决定

- base 按类型声明放 `DEBUG`。
- base 继续同时放小写 `debug`：直接用 base 并自己写 `issue` 的调用方以前只能读到它，删掉会让这类调用方静默失去调试开关。
- 三个适配器把 `DEBUG` 取出自用，并把小写 `debug` 从交给底层请求库的配置里去掉。

考虑过只改适配器去读小写 `debug`：这样类型声明与实际不符的问题留着，自定义 `issue` 的调用方照类型读 `DEBUG` 仍然读不到，所以没有采用。

## 后果

- 自定义 `issue` 读 `DEBUG` 或 `debug` 都能拿到开关；新代码应读 `DEBUG`。
- 以后若删掉小写 `debug`，属于对直接使用 base 的调用方的不兼容变更，需要新写一条决策并按破坏性变更发版。
- `tests/debug-contract.ts` 固定「适配器打印网络阶段日志」与「调试开关不传给底层请求库」。
