# 0006 发布拆成 `lerna version` 与 `lerna publish from-package`

- 状态：生效
- 记录日期：2026-12-01（决定在 1.3.1 发布前做出，此处补记）

## 背景

升到 Lerna 9 后，用一条 `lerna publish` 同时完成升版本与发包时，发出去的适配器包里对 base 的内部依赖被写回旧版本。

## 决定

发布分两个进程：先 `lerna version` 生成版本提交与标签（不推送），再 `lerna publish from-package` 按 package.json 里的版本发包。

## 后果

- 不要把这两步合回一条 `lerna publish`，除非确认 Lerna 已修复内部依赖写回的问题。
- `from-package` 只发 npm 上还没有的版本；版本提交与标签由工作流后续步骤推送。
