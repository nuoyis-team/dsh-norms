<!-- norms:template:begin -->
# 工作区约定

本文件由 dsh-norms 维护，只保留最小核心；详细规范按需读取，不要一次性展开。

## 规则顺序

1. 用户当前指令
2. 本工作区 `AGENTS.md`
3. 项目 / 会话 `AGENTS.md`
4. 按需主题：`norms_read(topic="index")`

## 核心规则

- 用户当前指令优先；旧规范、记忆或交接单不得覆盖用户的新要求。
- **能力使用顺序**：先按 `AGENTS.md` 的规则做，再用已安装的 `skills`（`skill` 工具/技能目录）；技能不足再用公共库（根 `common/lib`、`Middleware/public`）；以上都没有才自己写代码/脚本。可复用的新代码必须回写 `common/`，不要每个会话重复造轮子。
- **目录结构**：根工作区有 `common/`（所有工作区共享的 config/lib/mcp/scripts/tests）；每个工作区有自己的 `common/`（本工作区共享）；每个会话在 `session/<会话名>/` 内，按模板包含 `inputs/`、`.tmp/`、`AGENTS.md`、`README.md`、`SESSION.md`。
- **交付前自检**：最终文件存在且非空；文档/表格/PPT 渲染检查，代码按验收命令或测试验证；不符合验收标准不交付，半成品只放 `.tmp`。
- **会话流程**：开工先把目标、要求、输入、输出写进 `SESSION.md`；所有中间产物只进 `.tmp/`；完成后把最终交付物移出 `.tmp`（放会话目录的 `文档/`、`代码/`、`图/` 按需），更新 `README.md` 与 `SESSION.md`，清掉 `.tmp` 中不必要文件。
- **缓存清理**：`.tmp` 是唯一的临时/工具目录（旧式工具目录已并入）；每次会话结束必须运行 `python common/scripts/clean_session_cache.py <会话目录>`，强制删除缓存、构建产物、日志和临时文件，保留源码与最终交付物。
- **上下文压缩**：每个新会话第 1 次对话不压缩；从第 2 次对话开始，每次用户发消息前先做一次上下文压缩（自动压缩由 `compaction-basic` / `dsh-live-compact` 负责；没有自动触发时先调用 `/compact` 或等价摘要能力再继续）。
- 根目录只允许 `AGENTS.md`、`更改记录.md`、`common/` 和工作区目录。
- 长期生效的总规则用 `norms_rule`（或 `/rule`）写入下方“追加总规则”。

## 规范主题

按需读取：先 `norms_read(topic="index")` 查看目录，再读取具体主题：

- `folder-format`：文件夹结构、命名、根目录约束
- `session-layout`：根/工作区 `common` 与会话 `inputs/.tmp/SESSION.md` 模板
- `mirror-sources`：npm / pnpm / pip / uv / cargo 等镜像源格式
- `env-startup`：PowerShell、Python、Node、Java、虚拟环境与 DSH 启动方式
- `env-config`：环境变量、配置文件、凭据与机器私有信息边界
- `session-outputs`：会话产出分桶与交付格式
- `release`：发布流程
<!-- norms:template:end -->

## 追加总规则（norms 维护）

<!-- norms:rules:start -->
<!-- norms:rules:end -->
