# @done-coding/request-uni

基于 [@done-coding/request-base](../base/README.md) 的 uni-app 请求封装（`uni.request`）：统一请求流程、成功结果与错误结构。

## 能力

- 同一套流程：成功判定、结果结构、错误结构与另外两个适配器一致。
- 只有业务成功才 resolve，结果结构固定为 `code`、`data`、`message`、`_raw`（即 `uni.request` 的响应对象），另带 HTTP 元信息 `_response`。
- 失败统一 reject 为本库的错误类，带错误码、文案、是否业务错误与错误类别 `kind`；小程序平台的错误码按平台字段读取。
- 非成功 HTTP 可按标准失败包体解析，默认关闭，配置一行开启。
- `beforeError` 可改写错误、决定是否提示，或返回 `{ reload: true }` 重新请求；没有其他自动重试。
- 缓存由调用方注入读写方法。
- `request(apiConfig, true)` 打印请求前、网络、错误处理、重发等阶段的日志；调试开关不会传给底层请求库。
- 重导出 `@done-coding/request-base` 的全部导出（错误类、`InnerErrorCode`、`getErrorFromResponse` 等）。

### 接口

- `createRequest<S>(options)`：返回请求函数 `request(apiConfig, debug?)`；`S` 是响应包体类型，`apiConfig` 是 `uni.request` 的选项。
- 请求的 `url` 以 `http` 或 `https` 开头时原样使用，否则拼在 `basePath` 后面。

### 配置项

- `basePath`、`timeout`（必填）：根路径与超时毫秒数；单次请求的 `timeout` 可覆盖。
- `getBusinessCode`、`getBusinessMsg`、`getBusinessData`（必填）：从响应对象取业务码、文案、数据。
- `businessSuccessCodeList`：业务成功码列表，默认 `[200]`；`isSuccessBusinessCode(code, res)` 优先。
- `networkSuccessCodeList`：网络成功状态码列表，默认 200–299；`isSuccessNetworkCode(code)` 优先。
- `beforeRequest(config)`：发请求前改写配置（如统一加请求头），可返回 Promise。
- `beforeError(error, { apiConfig, extendConfig })`：reject 前的错误处理。
- `getErrorFromResponse`：非成功 HTTP 的解析器，默认不配置。
- `showToast(message)`：错误提示函数，不配置则不提示；`uiConfig.errorToast` 控制是否提示，默认 true。
- `cacheConfig.useCache` 与 `cache`（`getKey`、`getCache`、`setCache`）：缓存开关与读写方法。

参数、默认值、错误字段与边界情况的完整说明见仓库内的 [request 领域现状](../../docs/governance/modules/request/SNAPSHOT.md)。

## 结构

- 依赖 `@done-coding/request-base`、lodash.get、lodash.omit。
- 对等依赖 @dcloudio/uni-app `^2.0.2-0`：Vue2 版 uni-app 的 2.0.2 系列（含 alpha）。
- 运行在 uni-app 环境，使用全局 `uni`。
- 发布 ESM（`es/`）、CJS（`lib/`）与类型声明（`types/`），无副作用。

## 运行

### 安装

```bash
pnpm add @done-coding/request-uni
```

### 基础用法

```ts
import { createRequest } from "@done-coding/request-uni";

const request = createRequest<{ code: number; message: string; data: any }>({
  basePath: "https://api.example.com",
  timeout: 5000,
  // 取值方法收到的是 uni.request 的响应对象
  getBusinessCode: (res) => res.data.code,
  getBusinessMsg: (res) => res.data.message,
  getBusinessData: (res) => res.data.data,
});

const result = await request<{ id: number }>({
  url: "/api/data",
  method: "GET",
  data: { id: 1 },
});
```

### 完整配置

```ts
import { createRequest } from "@done-coding/request-uni";

const request = createRequest<{ code: number; message: string; data: any }>({
  basePath: "https://api.example.com",
  timeout: 5000,
  getBusinessCode: (res) => res.data.code,
  getBusinessMsg: (res) => res.data.message,
  getBusinessData: (res) => res.data.data,
  businessSuccessCodeList: [200],
  networkSuccessCodeList: [200, 201, 202],
  // 可在这里统一加请求头
  beforeRequest: (config) => ({
    ...config,
    header: { ...config.header, Authorization: "Bearer token" },
  }),
  beforeError: (error) => ({ newError: error, canShowErrorToast: true }),
  showToast: (message) => uni.showToast({ title: message, icon: "none" }),
  uiConfig: { errorToast: true },
  cacheConfig: { useCache: false },
  cache: {
    getKey: (config) => `${config.url}-${JSON.stringify(config.data)}`,
    setCache: async (key, data) => {
      console.log(key, data);
    },
    getCache: async () => undefined,
  },
});

await request({
  url: "/api/data",
  method: "GET",
  data: { id: 1 },
  cacheConfig: { useCache: true },
});
```

### 开启标准错误解析

```ts
import { createRequest, getErrorFromResponse } from "@done-coding/request-uni";

createRequest<{ code: number; message: string; data: any }>({
  basePath: "https://api.example.com",
  timeout: 5000,
  getBusinessCode: (res) => res.data.code,
  getBusinessMsg: (res) => res.data.message,
  getBusinessData: (res) => res.data.data,
  getErrorFromResponse: getErrorFromResponse,
});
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
