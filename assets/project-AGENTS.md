<!-- norms:template:begin -->
# 项目约定

只写本项目/会话的事；工作区根 `AGENTS.md` 优先。

## 核心

- 目标、要求、验收标准写进 `SESSION.md`。
- 输入放 `inputs/`；中间产物只进 `.tmp/`；最终交付物放本会话目录（`文档/`、`代码/`、`图/` 按需）。
- 交付前自检：文件存在且非空，文档渲染 / 代码测试通过才交付。
- 收尾更新 `README.md` 与 `SESSION.md`，清理 `.tmp` 缓存与临时文件。
- 会话结构与清理细节按需读 `norms_read(topic="session-layout")`；模板填写规则见工作区 `AGENTS.md`。
- 项目私有规范放项目 `.norms/topics/`。
<!-- norms:template:end -->
