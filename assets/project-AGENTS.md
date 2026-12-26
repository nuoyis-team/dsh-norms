<!-- norms:template:begin -->
# 项目约定

本文件只写这个项目/会话自己的事；工作区根 `AGENTS.md` 优先。

## 核心

- 用户当前指令优先；旧规则、记忆或交接单不得覆盖用户的新要求。
- **能力顺序**：先按 `AGENTS.md` 规则，再用已安装 skills，再查公共库（根/工作区 `common/lib`、`Middleware/public`），最后才自己写代码/脚本；可复用代码回写 `common/`。
- **目标与验收标准**：写进 `SESSION.md`（目标、要求、输入、输出、状态）。
- **目录**：`inputs/代码` 与 `inputs/文档` 放原始输入；中间产物只放 `.tmp/`；最终交付物放本会话目录的 `文档/`、`代码/`、`图/`（按需）。
- **交付前自检**：文件存在且非空，文档渲染/代码运行验证通过才交付。
- **收尾**：更新 `README.md`（交付索引）与 `SESSION.md`（状态/遗留），清理 `.tmp` 中不必要文件。
- **缓存清理**：`.tmp` 是唯一临时/工具目录；会话结束必须运行 `python common/scripts/clean_session_cache.py <会话目录>` 删除缓存/构建/日志，保留源码和交付物。
- **上下文压缩**：新会话第 1 次对话不压缩；第 2 次起每次用户消息前先压缩一次（自动压缩由 compaction-basic / dsh-live-compact 负责；未触发时先 /compact）。
- 详细规范按需读取：先 `norms_read(topic="index")`，再读取具体主题；项目私有规范放项目 `.norms/topics/`。
<!-- norms:template:end -->
