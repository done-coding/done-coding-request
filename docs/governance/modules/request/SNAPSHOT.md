# request 领域

> 文档定位：快照 · 适用于 `MODULES.md` 所列 request 代码路径；写法见 `../../DEVELOPMENT.md`。

## 能力

### 定位与契约

- 给使用 Axios、ofetch 或 uni.request 的应用开发者提供无业务语义的请求封装：发请求、判成功、统一结果与错误。
- 没有业务实体，没有持久状态，没有数据库。
- 对外契约是四个包的公开入口（`packages/*/src/index.ts`）与其导出的类型声明；没有单独生成的 API 文档。
- 三个适配器的入口重导出 base 的全部导出，再提供各自的 `createRequest`。

### 创建与调用

- 适配器的 `createRequest(options)` 返回请求函数 `request(apiConfig, debug?)`，返回 `Promise<RequestResult>`，数据类型用泛型指定。
- base 的 `createRequest(options)` 返回 `Request` 实例，请求方法是实例的 `request`；`options.issue` 必填，负责真正发请求。
- `basePath`、`timeout` 必填，没有默认值。
- 单次请求的配置原样交给传输层；单次传 `timeout` 时覆盖全局。
- 三个业务取值方法 `getBusinessCode`、`getBusinessMsg`、`getBusinessData` 由调用方提供。
- 取值方法的入参：Axios 是 `AxiosResponse`，ofetch 是响应包体，uni 是含 `data` 的响应对象。
- Axios 适配器必须传 `axios`（AxiosStatic，内部调用 `axios.create` 与 `axios.isAxiosError`），可用 `instanceCreateConfig` 传给 `axios.create`。
- ofetch 适配器必须传 `Fetch`（`$Fetch`，从外部传入以兼容 nuxt），可用 `instanceCreateConfig` 传给 `Fetch.create`。
- uni 适配器用全局 `uni.request`；`url` 以 `http` 或 `https` 开头时原样使用，否则拼在 `basePath` 后。
- `beforeRequest` 只有一个，默认原样返回配置；没有拦截器链。
- `beforeRequest` 抛出的非本库错误包成 `REQUEST_ERROR` 网络错误；抛出本库错误时原样拒绝。

### 成功判定与成功结果

- 网络成功默认是 HTTP 200–299；`isSuccessNetworkCode` 优先于 `networkSuccessCodeList`。
- 业务成功默认看业务码是否在 `[200]` 中；`isSuccessBusinessCode(code, res)` 优先于 `businessSuccessCodeList`。
- 业务码类型是 number 或 string。
- 成功判定只看业务码，HTTP 201 包体的业务码为 200 时成功。
- 恒返回 HTTP 200 的后端照旧按业务码判定成败，不调用 `getErrorFromResponse`。
- 成功结果 `RequestResult` 含 `code`、`data`、`message`、`_raw`。
- `_raw` 是传给取值方法的那个对象：Axios 为 `AxiosResponse`，ofetch 为包体，uni 为响应对象。
- 成功结果另带 `_response={status,statusText,headers}`，headers 保留传输库原始类型，可读 Location；见 `docs/decisions/0003-success-response-metadata.md`。
- uni 的 `_response.statusText` 为空字符串。

### 失败结果

- 失败一律以 `RequestFailResultBase` 子类拒绝：`RequestFailResultNetwork`（`isBusinessError=false`）或 `RequestFailResultBusiness`（`isBusinessError=true`）。
- 失败对象含 `code`、`message`、`isBusinessError`，可选 `httpStatus`、`retryable`、`outcome`、`fields`、`kind`、`requestId`、`cause`。
- `kind`：`network` 为无响应或传输失败，`http` 为非成功 HTTP，`business` 为成功 HTTP 下的业务失败。
- `RequestFailResultNetwork` 的 `cause` 是必有属性，未传入时值为 undefined；见 `docs/decisions/0004-network-error-cause-required.md`。
- 成功 HTTP 下业务码不在成功集合内：业务错误，`kind=business`，带 `httpStatus`。
- 成功 HTTP 下业务码为 undefined 且未判为成功，或任一取值方法抛错：`DISPATCH_RESPONSE` 网络错误。
- 无响应：超时为 `NO_RESPONSE_TIMEOUT`，文案「请求超时」；离线为 `NO_RESPONSE_OFFLINE`，文案「网络未连接」。
- 无响应的其余情况：Axios、ofetch 为 `NO_RESPONSE` 或 `REQUEST_ERROR`；uni 取平台错误码，取不到为 `NO_NETWORK_CODE`。
- 无响应的错误不带 `httpStatus`，原始错误放在 `cause`。
- uni 的 `request:fail timeout` 归为 `NO_RESPONSE_TIMEOUT`；见 `docs/decisions/0002-keep-transport-bug-fixes.md`。
- ofetch 已收到 HTTP 响应时按响应处理，即使 `navigator.onLine=false`；见同一条决策。

### 非成功 HTTP

- 三个适配器都经 base 的 `createHttpError` 生成非成功 HTTP 的错误；它也导出给自定义传输用。
- 取值来源：Axios 取 `response.status`、`statusText`、`data`；ofetch 取 `status`、`statusText`、`_data`；uni 取 `statusCode`、`data`，statusText 传空字符串。
- 错误都带 `httpStatus`、`kind=http`，原始错误或响应放在 `cause`。
- 包体根上有字符串 `requestId` 时取为错误的 `requestId`。
- 默认不调用 `getErrorFromResponse`，也不调用业务取值方法；见 `docs/decisions/0001-standard-error-opt-in.md`。
- 默认结果：网络错误，`code` 为 HTTP 状态码。
- 默认文案：Axios、ofetch 用 statusText，空字符串也照用；uni 用 `errMsg`，为 undefined 时用状态码字符串。
- 配置 `getErrorFromResponse: getErrorFromResponse` 即开启标准解析；四个包的入口都导出这个函数。
- 解析器签名 `(response, getters)`：`response` 为 `{status, statusText, body}`，`getters` 的三个方法收包体，内部转成各适配器取值方法的入参。
- 解析器返回 `{code?, message?, retryable?, outcome?, fields?}`；调用方可换成自己的解析器。
- 标准解析器用 `getBusinessCode`、`getBusinessMsg` 读业务码与文案，从包体 `error` 读附加字段。
- 附加字段只收合法类型：`retryable` 为布尔，`outcome` 为 `not_executed` 或 `unknown`，`fields` 为数组；元素原样保留，不改写定位。
- 文案方法抛错时仍保留已取得的业务码。
- 取得业务码：业务错误，`isBusinessError=true`，`kind` 仍为 `http`；业务码为 200 也拒绝。
- 解析器返回 undefined、取不到 string 或 number 业务码、或解析器抛错：按 HTTP 状态兜底，网络错误，`code` 为 HTTP 状态码。
- 开启后的兜底文案：解析器给的文案，否则 statusText，再否则 `HTTP <status>`。
- 标准失败包体：真实 4xx 或 5xx 状态，根上 `code` 为字符串业务码、`message`、`data`、`requestId`，`error` 里放 `retryable`、`outcome`、`fields`。

### 错误处理、提示与重发

- 拒绝前先调用 `beforeError(error, {apiConfig, extendConfig})`。
- `beforeError` 返回 `{reload: true}` 时用同一配置重新请求；没有其他自动重试，`retryable` 不触发重试。
- `beforeError` 返回 `{newError, canShowErrorToast}` 时以 `newError` 拒绝；`canShowErrorToast` 默认 true。
- `newError` 不是本库错误类时按 `isBusinessError` 包成业务错误或网络错误，上面的字段一并保留。
- 没有配置 `beforeError` 时原错误照常拒绝，并允许提示。
- `beforeError` 自身抛错：以 `DEAL_ERROR` 网络错误拒绝，并允许提示。
- `issue` 抛出的非本库错误同样按 `isBusinessError` 包装后拒绝。
- 提示条件：允许提示，且合并后的 `uiConfig.errorToast` 不为 false（默认 true）；此时调用 `showToast(newError.message)`。
- 没有配置 `showToast` 时不提示；提示怎么渲染、可访问性由宿主的 `showToast` 承担。
- 单次请求的 `uiConfig`、`cacheConfig` 浅合并覆盖全局配置。

### 缓存

- 缓存开启条件：合并后的 `cacheConfig.useCache` 为 true，且配置了 `cache`。
- `cache.getKey(apiConfig)`、`cache.getCache(key)`、`cache.setCache(key, result, cacheConfig)` 都由调用方提供；没有默认键，不选存储。
- `getCache` 返回结果时直接返回，不发请求；返回 undefined 视为无缓存。
- `setCache` 只在请求成功后调用。
- 三个缓存方法抛错只打印到 `console.error`，按无键、无缓存处理，不影响请求。

### 调试

- `request` 的第二个参数 `debug` 为 true 时，用 `console` 打印阶段日志，阶段名见 `packages/base/src/debug.ts`。
- base 打印发请求前、处理错误、重发、最终拒绝等阶段；适配器另打印网络阶段（网络成功、业务成功或失败、分发出错、网络出错）。
- 调试开关以 `DEBUG` 传给 `issue`，同时保留小写 `debug`；见 `docs/decisions/0007-debug-flag-in-issue-config.md`。
- 三个适配器都不把调试开关交给底层请求库，`beforeRequest` 收到的配置里也没有。
- 日志里的错误对象去掉 `cause`。

### 不做什么

- 不做鉴权、批准、重试策略、缓存后端、提示渲染，这些由宿主配置或承担。
- 不给业务判定，不从 `message` 猜业务原因。
- 没有界面。

## 结构

- `packages/base/`：请求执行（`main.ts`）、类型（`types.ts`）、错误类与内部错误码（`error.ts`）、非成功 HTTP 解析（`response-error.ts`）、业务分发与工具（`utils.ts`）、缓存（`cache.ts`）、调试（`debug.ts`）。
- `packages/axios/`、`packages/ofetch/`、`packages/uni/`：各自 `src/main.ts` 把传输层接到 base；ofetch 另有 `src/types.ts` 复制了 ofetch 的选项类型。
- 调用顺序：调用方建实例 → 合并配置并查缓存 → 适配器 `issue` 发请求 → 业务分发 → 返回结果，或经 `beforeError` 后拒绝。
- 分工：调用方提供取值方法与回调，传输层发请求，base 负责结果分发、缓存与错误钩子。
- 适配器只依赖 base，经包名 `@done-coding/request-base`（workspace 依赖）导入，互不导入。
- 适配器测试解析到的是 base 的构建产物（`es/`、`lib/`），改了 base 后先构建再测。
- 各包的 `src/__tests__/` 放本包测试；`tests/` 放三个适配器共用的错误矩阵。
- `tests/default-error-contract.ts`：未开启标准解析时的错误矩阵。
- `tests/standard-error-contract.ts`：开启标准解析时的错误矩阵。
- `tests/debug-contract.ts`：调试开关的矩阵（打印网络阶段日志、不传给底层请求库）。
- 各包根的 `index.html` 是本地调试宿主（`pnpm -F <包名> serve`，uni 不支持），不随包发布。
- 构建：Vite 产出 ESM（`es/`）与 CJS（`lib/`），vite-plugin-dts 合并产出类型（`types/`）。
- 发布内容是 `es`、`lib`、`types` 与包目录下的 `LICENSE`（MIT）；`sideEffects` 为 `[]`。
- base 运行时依赖：lodash.assign、lodash.curry、lodash.omit。
- 适配器运行时依赖：base、lodash.get、lodash.omit。
- Axios 适配器对等依赖 axios `^1.6.7`。
- ofetch 适配器对等依赖 ofetch `^1.3.4`。
- uni 适配器对等依赖 @dcloudio/uni-app `^2.0.2-0`。
- 这个范围覆盖 Vue2 版 uni-app 的 2.0.2 系列（带长后缀的版本，含 alpha），npm 与 pnpm 都能直接装上；理由见 [0008](../../../decisions/0008-uni-peer-range.md)。
- Vue3 版 uni-app（3.0.0 系列）不在对等依赖范围内。
- 开发依赖声明：TypeScript `^5.2.2`。
- 开发依赖声明：Vite `^5.0.10`。
- 开发依赖声明：Vitest `^1.1.1`。
- 开发依赖声明：vite-plugin-dts `^3.7.0`。
- 版本管理：Lerna `9.0.7`，independent 模式，pnpm workspace；workspace 排除 `uni_modules`。

## 运行

- 验证：`pnpm test`（四个包的测试都跑，需先有 base 的构建产物）。
- 全量：`pnpm check`（ESLint、Prettier、构建、测试）。
- CI：`.github/workflows/check.yml` 在推送到 master 与合并请求时按锁文件安装后跑 `pnpm check`；只改 Markdown 时不触发。
- CI 另打印随包发布依赖的许可证（`pnpm licenses list --prod`），这一步失败不影响结果。
- CI 用 Node 22。
- CI 用 pnpm `10.33.0`，与发布工作流一致。
- 测试用 Vitest；Axios、ofetch 用 MSW 模拟服务；uni 用 mock-uni-env 与 jsdom 模拟 `uni.request`。
- 测试只用本机模拟传输，不连真实网关、设备或宿主应用。
- base 的标准解析器另由 Axios 套件经公开入口测试（`packages/axios/src/__tests__/response-parser.spec.ts`）。
- 发布：`.github/workflows/oidc-release.yml`，PR 合入 `prerelease` 发 alpha，合入 `release` 发 latest；正式发布由维护者合入 `release` 触发。
- 发布工作流用 Node 22。
- 发布工作流用 pnpm `10.33.0`。
- 发布工作流把 npm 升到 `11.21.1`，以 `id-token: write` 走 npm 可信发布，不用 NPM_TOKEN；见 `docs/decisions/0005-npm-oidc-trusted-publishing.md`。
- 四个包已在 npm 登记这个工作流文件为可信发布者，改文件名要同步改 npm 上每个包的配置。
- 发布先 `lerna version` 再 `lerna publish from-package`；见 `docs/decisions/0006-lerna-version-then-publish-from-package.md`。
- 版本号按 conventional commits 计算；只改 Markdown 或测试文件不触发版本变更。
- 发布提交带 `[skip ci]`；发布后推送目标分支与标签。
- 合入 `release` 后 master 快进到 release，prerelease 强制重置到 master。
