# @done-coding/request-axios

基于 [@done-coding/request-base](../base/README.md) 的 axios 请求封装：统一请求流程、成功结果与错误结构。

## 能力

- 同一套流程：成功判定、结果结构、错误结构与另外两个适配器一致。
- 只有业务成功才 resolve，结果结构固定为 `code`、`data`、`message`、`_raw`（即 `AxiosResponse`），另带 HTTP 元信息 `_response`。
- 失败统一 reject 为本库的错误类，带错误码、文案、是否业务错误与错误类别 `kind`。
- 非成功 HTTP 可按标准失败包体解析，默认关闭，配置一行开启。
- `beforeError` 可改写错误、决定是否提示，或返回 `{ reload: true }` 重新请求；没有其他自动重试。
- 缓存由调用方注入读写方法。
- `request(apiConfig, true)` 打印请求前、网络、错误处理、重发等阶段的日志；调试开关不会传给底层请求库。
- 重导出 `@done-coding/request-base` 的全部导出（错误类、`InnerErrorCode`、`getErrorFromResponse` 等）。

### 接口

- `createRequest<S>(options)`：返回请求函数 `request(apiConfig, debug?)`；`S` 是响应包体类型，`apiConfig` 是 axios 请求配置。

### 配置项

- `basePath`、`timeout`（必填）：根路径与超时毫秒数；单次请求的 `timeout` 可覆盖。
- `axios`（必填）：axios 本身（AxiosStatic），不是 `axios.create()` 得到的实例。
- `getBusinessCode`、`getBusinessMsg`、`getBusinessData`（必填）：从 `AxiosResponse` 取业务码、文案、数据。
- `instanceCreateConfig`：传给 `axios.create` 的其余选项（`baseURL`、`timeout`、`validateStatus` 由本包设置）。
- `businessSuccessCodeList`：业务成功码列表，默认 `[200]`；`isSuccessBusinessCode(code, res)` 优先。
- `networkSuccessCodeList`：网络成功状态码列表，默认 200–299；`isSuccessNetworkCode(code)` 优先。
- `beforeRequest(config)`：发请求前改写配置。
- `beforeError(error, { apiConfig, extendConfig })`：reject 前的错误处理。
- `getErrorFromResponse`：非成功 HTTP 的解析器，默认不配置。
- `showToast(message)`：错误提示函数，不配置则不提示；`uiConfig.errorToast` 控制是否提示，默认 true。
- `cacheConfig.useCache` 与 `cache`（`getKey`、`getCache`、`setCache`）：缓存开关与读写方法。

参数、默认值、错误字段与边界情况的完整说明见仓库内的 [request 领域现状](../../docs/governance/modules/request/SNAPSHOT.md)。

## 结构

- 依赖 `@done-coding/request-base`、lodash.get、lodash.omit。
- 对等依赖 axios `^1.6.7`。
- 发布 ESM（`es/`）、CJS（`lib/`）与类型声明（`types/`），无副作用。

## 运行

### 安装

```bash
pnpm add @done-coding/request-axios axios
```

项目里已有 axios 时只装本包。

### 基础用法

```ts
import axios from "axios";
import { createRequest } from "@done-coding/request-axios";

const request = createRequest<{ code: number; message: string; data: any }>({
  basePath: "https://api.example.com",
  timeout: 5000,
  // 传入 axios 本身（AxiosStatic），不要传 axios.create() 得到的实例
  axios,
  // 取值方法收到的是 AxiosResponse
  getBusinessCode: (res) => res.data.code,
  getBusinessMsg: (res) => res.data.message,
  getBusinessData: (res) => res.data.data,
});

const result = await request<{ id: number }>({
  url: "/api/data",
  method: "GET",
  params: { id: 1 },
});
```

### 完整配置

```ts
import axios from "axios";
import { createRequest } from "@done-coding/request-axios";

const request = createRequest<{ code: number; message: string; data: any }>({
  basePath: "https://api.example.com",
  timeout: 5000,
  axios,
  // 传给 axios.create 的其余选项（baseURL、timeout、validateStatus 由本包设置）
  instanceCreateConfig: {
    headers: { Authorization: "Bearer token" },
  },
  getBusinessCode: (res) => res.data.code,
  getBusinessMsg: (res) => res.data.message,
  getBusinessData: (res) => res.data.data,
  businessSuccessCodeList: [200],
  networkSuccessCodeList: [200, 201, 202],
  beforeRequest: (config) => config,
  beforeError: (error) => {
    if (error.code === 401) {
      // 例如刷新登录后返回 { reload: true } 重发
    }
    return { newError: error, canShowErrorToast: true };
  },
  showToast: (message) => console.error(message),
  uiConfig: { errorToast: true },
  cacheConfig: { useCache: false },
  cache: {
    getKey: (config) => `${config.url}-${JSON.stringify(config.params)}`,
    setCache: async (key, data) => {
      console.log(key, data);
    },
    getCache: async () => undefined,
  },
});

await request({
  url: "/api/data",
  method: "GET",
  params: { id: 1 },
  cacheConfig: { useCache: true },
  uiConfig: { errorToast: false },
});
```

### 开启标准错误解析

```ts
import axios from "axios";
import {
  createRequest,
  getErrorFromResponse,
} from "@done-coding/request-axios";

createRequest<{ code: number; message: string; data: any }>({
  basePath: "https://api.example.com",
  timeout: 5000,
  axios,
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
