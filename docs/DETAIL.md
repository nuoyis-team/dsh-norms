# 实现细节（dsh-norms 2.2.1）

## 只做 AGENTS.md

插件只维护 `AGENTS.md` 的模板区块和 `norms:rules` 规则区块；不注册 Python 审计、会话根文档或 toolkit 工具。

## 模板

- 工作区模板：`assets/AGENTS.md`，写入工作区根。
- 项目模板：`assets/project-AGENTS.md`，由 `norms_project action=ensure` 写入项目目录。
- 工作区模板约 1 KB（约 1,051 字节），只保留规则顺序和硬规则；能力顺序、交付自检、会话流程、上下文压缩等细则拆到 `workflow` 主题，模板填写红线细则拆到 `template-fill` 主题。

两个模板都使用同一组 marker：

```md
<!-- norms:template:begin -->
...
<!-- norms:template:end -->
```

## 规则

- `norms_rule` / `/rule` 只改 `<!-- norms:rules:start -->...<!-- norms:rules:end -->`。
- 每次写入前备份到 `<工作区>/.norms/backups/`，原子替换。
- 规则去重按归一化空白后的正文判断。

## 主题（按需读取）

查找顺序：

1. `<AGENTS 所在目录>/.norms/topics/<topic>.md`
2. 插件 `assets/topics/<topic>.md`

`norms_read(topic="...")` 同时返回可用主题列表；`norms_read(topic="index")` 用于查看目录。主题名只允许 `[a-z0-9-]`，防止路径穿越。

## 系统提示

`norms:index` 只输出规则顺序、`AGENTS.md` 路径与主题名，不内联主题正文，也不重复 `AGENTS.md` 里的规则正文。详细内容由 agent 在需要时调用 `norms_read`。

## 写入边界

- `isForbiddenRoot()` 判定目标目录是否为系统根目录：Windows 为任意盘符根目录（`C:\`、`D:\` …），macOS/Linux 为 `/`。
- 自动写入工作区模板（`ensureAgentsTemplate`）遇到根目录时返回 `blocked`，不创建 `AGENTS.md`、`.norms/` 或任何文件，并输出警告。
- `norms_rule`、`/rule` 与 `norms_project action=ensure` 遇到根目录时拒绝执行并返回明确提示；只读操作不受影响。
- 根模板同时写明这条硬规则，让 AI 在任意操作中都遵守：不止 `AGENTS.md`，工具安装、下载解压、缓存、自测数据也不得落在盘符根目录或 `/`。
- `folder-format` 主题记录了真实事故教训：`pwd -W` 在 MSYS bash 不可用导致变量退化成 `/selftest-data`，Windows 程序据此在 `C:\selftest-data` 建目录；主题给出相对路径写法、根目录拒绝兜底与收尾自检。

## 边界

- 不写凭据、机器私有路径；这些放 `AGENTS.local.md`。
- 不自动改写已有项目 `AGENTS.md`；`norms_project ensure` 遇到已存在文件会返回 `exists: true, changed: false`。
- 插件只写入工作区/项目目录下的 `AGENTS.md` 与 `.norms/` 备份；不碰用户提供的业务模板文件。
