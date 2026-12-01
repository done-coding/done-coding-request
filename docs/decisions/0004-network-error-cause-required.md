# 0004 `RequestFailResultNetwork.cause` 保持必有属性

- 状态：生效
- 记录日期：2026-12-01（决定在 1.3 系列发布前做出，此处补记）

## 背景

给错误对象加附加上下文时，`cause` 一度改成了可选属性。下游有代码把网络错误赋给 `{ cause: unknown }` 形状的类型，可选属性会让这类结构赋值在 TypeScript 下报 TS2322。

## 决定

- `RequestFailResultNetwork` 的 `cause` 是必有属性，类型 `unknown`；构造时未传入则值为 undefined。
- 业务错误的 `cause` 仍是可选。

## 后果

- 收窄或改成可选属于对外类型变更。
- `packages/base/src/__tests__/error.spec.ts` 与 `packages/axios/src/__tests__/cause-type.ts` 固定这一点；后者只在对 axios 包运行 `tsc --noEmit` 时生效。
