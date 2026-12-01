# @done-coding/request-base

请求库的公共层：统一请求流程、成功结果与错误结构。它只管业务层面的处理，不实现底层网络请求。

## 能力

一般不直接使用本包，按传输层选适配器：

- [@done-coding/request-axios](../axios/README.md)：基于 axios。
- [@done-coding/request-ofetch](../ofetch/README.md)：基于 ofetch，可用于 nuxt。
- [@done-coding/request-uni](../uni/README.md)：基于 uni.request。

要接其他传输层（fetch、XMLHttpRequest 等）时，用本包自己实现 `issue`。

- 同一套流程：无论哪种传输层，成功判定、结果结构、错误结构都一样。
- 只有业务成功才 resolve，结果结构固定为 `code`、`data`、`message`、`_raw`，另带 HTTP 元信息 `_response`。
- 失败统一 reject 为本库的错误类，带错误码、文案、是否业务错误与错误类别 `kind`。
- 非成功 HTTP 可按标准失败包体解析，默认关闭，配置一行开启。
- `beforeError` 可改写错误、决定是否提示，或返回 `{ reload: true }` 重新请求；没有其他自动重试。
- 缓存由调用方注入读写方法，本包只负责何时读、何时写。
- `request(apiConfig, true)` 打印请求前、错误处理、重发等阶段的日志；调试开关以 `DEBUG` 传给 `issue`。

### 导出

- `createRequest(options)`：创建 `Request` 实例，用实例的 `request(apiConfig, debug?)` 发请求。
- `Request`：请求实例类。
- `RequestFailResultBase`、`RequestFailResultNetwork`、`RequestFailResultBusiness`：错误类。
- `InnerErrorCode`：本库内部错误码（超时、离线、未响应、请求前出错等）。
- `getErrorFromResponse`：标准失败包体解析器，配置后开启。
- `createHttpError`：把非成功 HTTP 响应转成错误，供自定义传输层使用。
- `dispatchBusinessResult`：按业务码分发成功结果或业务错误。
- `callback2Promise`、`ensureSyncFnNotError`、`ensureAsyncFnNotError`、`resolveErrorMsg`、`catchBeforeError`：工具函数。
- `createDebugInfo`、`DebugStageEnum`、`DebugLevelEnum`：调试日志。
- 类型：`Options`、`RequestResult`、`RequestFailResult`、`ApiConfig`、`IssueConfig`、`CacheOptions` 等，以导出的声明为准。

### 配置项

- `basePath`（必填）：根路径，以 `BASE_PATH` 传给 `issue`。
- `timeout`（必填）：超时毫秒数，以 `TIMEOUT` 传给 `issue`。
- `issue`（必填）：真正发请求的函数，返回成功结果，失败时 reject。
- `getBusinessCode`、`getBusinessMsg`、`getBusinessData`（必填）：从响应取业务码、文案、数据。
- `businessSuccessCodeList`：业务成功码列表，默认 `[200]`。
- `isSuccessBusinessCode(code, res)`：判断业务成功，优先于列表。
- `getErrorFromResponse`：非成功 HTTP 的解析器，默认不配置。
- `beforeError(error, { apiConfig, extendConfig })`：reject 前的错误处理。
- `showToast(message)`：错误提示函数，不配置则不提示。
- `uiConfig.errorToast`：是否提示错误，默认 true；单次请求可覆盖。
- `cacheConfig.useCache`：是否用缓存；单次请求可覆盖。
- `cache`：缓存方法 `getKey`、`getCache`、`setCache`。

参数、默认值、错误字段与边界情况的完整说明见仓库内的 [request 领域现状](../../docs/governance/modules/request/SNAPSHOT.md)。

## 结构

- 运行时依赖 lodash.assign、lodash.curry、lodash.omit。
- 发布 ESM（`es/`）、CJS（`lib/`）与类型声明（`types/`），无副作用。

## 运行

### 安装

```bash
pnpm add @done-coding/request-base
```

### 自己实现 issue

```ts
import {
  createHttpError,
  createRequest,
  dispatchBusinessResult,
} from "@done-coding/request-base";

interface Body {
  code: number;
  message: string;
  data: any;
}

const businessOptions = {
  getBusinessCode: (body: Body) => body.code,
  getBusinessMsg: (body: Body) => body.message,
  getBusinessData: (body: Body) => body.data,
};

const { request } = createRequest<{ url: string; method?: string }, Body>({
  ...businessOptions,
  basePath: "https://api.example.com",
  timeout: 5000,
  // 真正发请求的函数：成功时交给 dispatchBusinessResult，失败时以本库错误拒绝
  issue: async ({ BASE_PATH, TIMEOUT, url, method }) => {
    const res = await fetch(`${BASE_PATH}${url}`, {
      method,
      signal: AbortSignal.timeout(TIMEOUT),
    });
    const body = await res.json();
    if (!res.ok) {
      throw createHttpError({
        response: { status: res.status, statusText: res.statusText, body },
        options: businessOptions,
        toBusinessResponse: (b) => b as Body,
      });
    }
    return dispatchBusinessResult(body, businessOptions);
  },
});

const user = await request<{ name: string }>({ url: "/user", method: "GET" });
```

### 开启标准错误解析

在已有配置里加一行即可：

```ts
import { getErrorFromResponse } from "@done-coding/request-base";

const options = {
  // ...原有配置
  getErrorFromResponse: getErrorFromResponse,
};
```

开启后，非成功 HTTP 的包体按下面的形状读取，`error` 里的字段原样带到错误对象上：

```json
{
  "code": "ORDER_NOT_FOUND",
  "message": "订单不存在",
  "data": null,
  "error": { "retryable": false, "outcome": "not_executed", "fields": [] },
  "requestId": "req-1"
}
```

### 许可证

MIT，见包内 `LICENSE`。
