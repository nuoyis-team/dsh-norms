# 使用说明（dsh-norms 2.1）

## 安装

从 npm（发布后）：

```text
plugin_manager action=install_bundle target=dsh-norms@2.1.2
```

从本目录开发调试：

```text
plugin_manager action=install_bundle target=<插件目录的绝对路径>
```

目录安装会变成 link；修改 `index.js` 或 `assets/` 后，重新调用 `plugin_manager set_plugin` 或重装即可生效。

## 工具

| 工具 | 作用 |
| --- | --- |
| `norms_read` | 读取工作区/项目 `AGENTS.md`，或 `topic="..."` 读取 `.norms/topics` / 插件主题。只读 |
| `norms_rule` | 追加一条总规则到根 `AGENTS.md`，去重、备份 |
| `norms_status` | 查看 `AGENTS.md` 规则数、字节数与可用主题 |
| `norms_project` | `ensure` 创建最小项目 `AGENTS.md`；`read` 读取项目 `AGENTS.md` |

命令：`/rule <文本>` 是 `norms_rule` 的最短入口。

## 主题规范

工作区/项目本地主题优先：

```text
<工作区>/.norms/topics/<topic>.md
<项目>/.norms/topics/<topic>.md
```

没有本地主题时回退到插件 `assets/topics/`。先读取目录：

```text
norms_read(topic="index")
```

内置主题目前包括：`folder-format`、`mirror-sources`、`env-startup`、`env-config`、`session-outputs`、`release`。

## 配置

| 键 | 默认 | 说明 |
| --- | --- | --- |
| `enabled` | `true` | 总开关 |
| `agentsTemplate` | `assets/AGENTS.md` | 工作区根模板 |
| `projectTemplate` | `assets/project-AGENTS.md` | 项目级模板 |
| `topicsDir` | `assets/topics` | 插件内置主题目录 |
| `localTopicsDir` | `.norms/topics` | 工作区/项目本地主题目录 |
| `installAgentsTemplate` | `true` | 新建/加载工作区时同步模板区块 |
| `maxRuleChars` | `500` | 单条规则上限 |
| `injectPrompt` | `true` | 注入最小规则入口 |
| `tool` | `true` | 注册工具 |
| `command` | `true` | 注册 `/rule` |

## 自测

```bash
node --check index.js
node tests/test-lib.mjs
node tests/test-apply.mjs
```
