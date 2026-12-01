# 治理文件维护规则

> 只在改本目录下的文件时适用。

- 需求条目：`backlog/<6位base36>-<slug>.md`，frontmatter 有 `id`、`title`、`modules`、`created`、`parent`；`modules` 取自 `MODULES.md` 的领域名。
- 批次：`schedule/<6位base36>-<slug>/`，里面是 `PROGRESS.md` 和条目文件；`PROGRESS.md` 的 frontmatter 有 `id`、`title`、`modules`、`created`、`source`、`after`。
- 判不做的条目 `git mv` 到 `dropped/`，写上 `dropped: <理由>` 和 `dropped_at: <日期>`；做完的条目删除；做完的批次整目录 `git mv` 到 `archive/`，只留 `PROGRESS.md`。
- `BACKLOG.md`、`SCHEDULE.md`、`ARCHIVE-DONE.md`、`DROPPED.md`、`ISSUE.md` 是生成的清单，[MUST NOT] 手改。改了条目或批次后，同一次提交里运行 `dc-harness lists --dir <本目录>` 重新生成，并运行 `dc-harness check --dir <本目录>`。
- 本目录的 `SNAPSHOT.md` 只留指向（整个仓的现状在根 `README.md`，各领域的在 `modules/<领域>/SNAPSHOT.md`）和治理工具要读的内容；现状文档的写法见 `DEVELOPMENT.md`。

## 本仓约定

- `issue/` 是外部反馈收件箱：外部方只填 `id`、`title`、`created`、`from`，正文写现象与复现。分诊由用户触发，补领域后移入批次、`backlog/` 或 `dropped/` 并重生成清单。
- 本目录 `CLAUDE.md` 首个非空行是 `@AGENTS.md`，只在其后追加 Claude 专属规则，不复制公共正文。
