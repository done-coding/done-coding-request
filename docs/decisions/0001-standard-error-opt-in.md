# 0001 非成功 HTTP 的标准错误解析默认关闭，显式开启

- 状态：生效
- 记录日期：2026-12-01（决定在 1.3 系列发布前做出，此处补记）

## 背景

下游后端开始用标准失败包体：真实 4xx/5xx 状态，包体根上放字符串业务码、文案和 `requestId`，`error` 里放 `retryable`、`outcome`、`fields`。请求库需要能读出这些字段。

最早的实现默认就解析非成功 HTTP 的包体。下游兼容性检查发现这改变了 1.2.3 及以前的行为：非成功 HTTP 原来一律是网络错误，`code` 为 HTTP 状态码，文案取 statusText（uni 取 errMsg），不调用业务取值方法。已有调用方按这些旧字段分支处理，默认解析会让它们走错分支，业务取值方法也可能在异常包体上产生副作用。

## 决定

- 非成功 HTTP 的解析器 `getErrorFromResponse` 是可选配置，默认不配置。
- 不配置时保持旧行为：网络错误、`code` 为 HTTP 状态码、旧文案规则、不调用业务取值方法；只追加 `httpStatus`、`kind`、`requestId`、`cause` 等附加字段。
- 标准解析器以同名函数从四个包导出，调用方在配置里加一行 `getErrorFromResponse: getErrorFromResponse` 开启。
- 开启后解析失败（取不到业务码、解析器返回 undefined 或抛错）按 HTTP 状态兜底，不把已收到的响应变成无响应错误。

## 后果

- 想要标准错误字段的调用方必须显式开启；不开启时 `isBusinessError=false` 不代表断网，要看 `kind`。
- 默认路径与开启路径各有一套共用测试矩阵（`tests/default-error-contract.ts`、`tests/standard-error-contract.ts`），改动非成功 HTTP 处理时两套都要过。
- 以后若要改成默认开启，属于对外行为变更，需要新写一条决策并按破坏性变更发版。
