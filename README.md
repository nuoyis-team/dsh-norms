# dsh-norms（AGENTS.md only）

> 作者：nuoyis/dsh-norms · 许可证：MIT

`dsh-norms` 只负责 **AGENTS.md**：工作区根 `AGENTS.md`、项目级 `AGENTS.md`，以及它们按需读取的规范主题。

## 它做什么

- **最小核心模板**：工作区根 `AGENTS.md` 压到约 1 KB（1,051 字节），只保留规则顺序和核心硬规则；项目模板约 0.7 KB。
- **按需主题**：详细规范放 `assets/topics/`（插件内置）或 `.norms/topics/`（工作区/项目本地），用 `norms_read(topic="...")` 读取。
- **规则落盘**：用户强调的长期规则用 `norms_rule` 或 `/rule` 写入 `AGENTS.md` 的 `norms:rules` 区块，自动去重并备份。
- **项目模板**：`norms_project action=ensure path=<项目目录>` 生成最小项目 `AGENTS.md`；已有文件不覆盖。
- **根目录保护**：禁止写入系统根目录（Windows 盘符根目录，尤其 `C:\`；macOS/Linux `/`），覆盖工具安装、下载解压、缓存、自测/临时数据；写入 `AGENTS.md`、`.norms/` 前自动拦截。
- **模板红线**：用户提供的模板文件禁止以任何途径修改，只有填写资格并保持原有格式；版面不确定先问用户。细则见 `template-fill` 主题。

## 不再负责

不注册 Python 审计/登记、会话根文档或 toolkit 复制工具。这些能力应从本插件移除，交给独立插件或项目脚本。

## 规则顺序

1. 用户当前指令
2. 工作区 `AGENTS.md`
3. 项目 `AGENTS.md`
4. `.norms/topics/` 或插件 `assets/topics/` 的按需主题

## 能力使用顺序与上下文规则

1. 先按 `AGENTS.md` 中的规则
2. 已安装的 `skills`（`skill` 工具/技能目录）
3. 公共库（根 `common/lib`、`Middleware/public`、工作区 `common/lib`）
4. 都没有才自己写代码/脚本；可复用代码回写 `common/`

每个新会话第 1 次对话不压缩；第 2 次起每次用户发消息前先做一次上下文压缩。

## 目录模板

- 根 `common/`：所有工作区共享的 config/lib/mcp/scripts/tests/templates。
- 工作区 `common/`：本工作区共享。
- 会话 `session/<会话名>/`：`inputs/文档`、`inputs/代码`、`.tmp/`、`AGENTS.md`、`README.md`、`SESSION.md`；最终交付物放 `文档/`、`代码/`、`图/`。
- 新会话从 `common/templates/session/` 复制骨架。

## 文档

- [使用说明](docs/USAGE.md)：安装、工具、配置
- [实现细节](docs/DETAIL.md)：模板、规则区块、主题读取

## 许可证

MIT
