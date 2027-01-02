# 使用说明（dsh-norms 2.2.1）

## 安装

从 npm（发布后）：

```text
plugin_manager action=install_bundle target=dsh-norms@2.2.1
```

从本目录开发调试：

```text
plugin_manager action=install_bundle target=<插件目录的绝对路径>
```

目录安装会变成 link；修改 `index.js` 或 `assets/` 后，重新调用 `plugin_manager set_plugin` 或重装即可生效。

## 测试通过后切回线上版

开发调试用目录安装即可，但**每次安装完毕、测试确认正常后，必须切回线上发布版**，避免 profile 依赖本机绝对路径，保证备份和迁移可用：

```text
plugin_manager action=remove_bundle target=dsh-norms
plugin_manager action=install_bundle target=dsh-norms@<已发布版本号>
```

- 切回后检查 `~/.dsh/profiles/<profile>/package.json`：依赖应为版本号（如 `"dsh-norms": "2.2.1"`），不是 `link:...`；`node_modules/dsh-norms` 应是普通目录而不是符号链接。
- 若 `remove_bundle` 后 `node_modules/dsh-norms` 仍残留旧 symlink 导致 pnpm 报 `EPERM: rename`，手动删掉该 symlink（只删链接本身，不要删源码目录）后重试 `install_bundle target=dsh-norms@<版本>`。
- 最后调用一次 `norms_status` 确认线上版本已加载（AGENTS 字节数、规则数、可用主题正常）。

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

内置主题目前包括：`workflow`、`template-fill`、`folder-format`、`session-layout`、`mirror-sources`、`env-startup`、`env-config`、`session-outputs`、`release`。

## 系统根目录保护

- Windows 禁止写入盘符根目录（尤其 `C:\`），macOS/Linux 禁止写入 `/`。
- 覆盖任何 AI / 子代理 / 脚本 / 工具的行为：工具安装、下载解压、缓存、日志、自测数据都不得到根目录；临时产物只进会话 `.tmp/`。
- 工作区根是上述目录时，插件加载不会写入 `AGENTS.md` / `.norms/`；`norms_rule`、`/rule`、`norms_project action=ensure` 会直接报错拒绝。
- 请把工作区放在用户目录或项目子目录下再使用。
- 路径写法、根目录拒绝兜底与收尾检查见 `norms_read(topic="folder-format")`。

## 模板红线

根 `AGENTS.md` 已写入四条核心约束：用户当前指令优先；用户提供的模板文件只读、只有填写资格且保持原有格式；版面不确定先问用户；禁止写入系统根目录。完整示例与自检清单见 `norms_read(topic="template-fill")`。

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
