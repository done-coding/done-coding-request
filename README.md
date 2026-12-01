# done-coding-request

## 能力

- 无业务语义的通用请求库，给使用 axios、ofetch 或 uni.request 的应用开发者用；不承载业务实体。
- `@done-coding/request-base`：公共层，统一请求流程、成功结果与错误结构。
- `@done-coding/request-axios`：把同一套请求契约接到 axios。
- `@done-coding/request-ofetch`：把同一套请求契约接到 ofetch，可用于 nuxt。
- `@done-coding/request-uni`：把同一套请求契约接到 uni.request。
- 本仓只发布 npm 包，没有服务部署。

## 结构

- [`packages/base/`](packages/base/README.md)：公共请求契约与执行核心。
- [`packages/axios/`](packages/axios/README.md)：axios 适配器。
- [`packages/ofetch/`](packages/ofetch/README.md)：ofetch 适配器。
- [`packages/uni/`](packages/uni/README.md)：uni.request 适配器。
- 三个适配器以包名依赖 base，互不依赖；各包内部结构见 request 领域快照。
- `tests/`：三个适配器共用的错误测试矩阵。
- `docs/governance/`：领域表、领域快照、需求池与批次；[request 领域快照](docs/governance/modules/request/SNAPSHOT.md) 写行为细节。
- `docs/decisions/`：决策记录。
- `.github/workflows/check.yml`：推送到 master 与合并请求时跑 `pnpm check`，只改 Markdown 的提交跳过。
- `.github/workflows/oidc-release.yml`：发布工作流。
- `LICENSE`：MIT 许可证；四个包目录各有一份，随包发布。
- pnpm workspace 管依赖，Lerna 管版本与发布。

## 运行

- 包管理器只用 pnpm（`preinstall` 拦截其他客户端）；`packageManager` 未锁定版本。
- Node 版本要求见根 `package.json` 的 `engines`（>=18）。
- `pnpm install`：安装依赖。
- `pnpm check`：全量检查，依次跑 `pnpm lint`、`pnpm -r build`、`pnpm test`；CI 跑的也是它。
- `pnpm lint`：用 ESLint 与 Prettier 检查代码文件（不含 Markdown）。
- `pnpm test`：跑四个包的测试（非监听模式）。
- `pnpm -F <包名> test --run`：跑单个包的测试；包内 `test` 脚本默认是监听模式。
- `pnpm test:changed`：只跑相对远端 master 改到的包及依赖它们的包。
- `pnpm -r build`：构建四个包；适配器的测试用的是 base 的构建产物。
- `pnpm -r clean`：清掉构建产物。
- `pnpm -F <包名> dev`：监听源码持续构建。
- `pnpm log`：生成根 `CHANGELOG.md`；各包的变更日志由发布流程生成。
- 根目录的 ESLint 与 Prettier 配置供四个包共用。
- 提交前钩子对暂存的代码文件跑 `eslint --fix` 与 `prettier --write`；Markdown 不在钩子范围内，要单独跑 Prettier。
- 提交说明由 commitlint 按 conventional commits 检查。
- 发布：PR 合入 `prerelease` 发 alpha 版，合入 `release` 发正式版，细节见 request 领域快照。
