# 0003 成功结果用 `_response` 携带 HTTP 元信息，不改 `_raw`

- 状态：生效
- 记录日期：2026-12-01（决定在 1.3 系列发布前做出，此处补记）

## 背景

标准接口在创建资源时返回 201 和 Location 响应头，调用方需要读到 HTTP 状态与响应头。成功结果原来只有 `code`、`data`、`message`、`_raw`，而 `_raw` 在三个适配器里形状不同（Axios 为整个响应，ofetch 为包体，uni 为响应对象），已有调用方会读它。

## 决定

- 成功结果新增可选字段 `_response={status, statusText, headers}`，`headers` 保留传输库的原始类型。
- `_raw` 保持各适配器原来的形状，不为统一元信息而改。

## 后果

- 读 HTTP 状态与响应头统一看 `_response`，不必区分适配器。
- `headers` 的读法随传输库不同（如 ofetch 为 `Headers`，需 `get`）；uni 没有标准 statusText，`_response.statusText` 为空字符串。
