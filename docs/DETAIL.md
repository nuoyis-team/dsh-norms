# 实现细节（dsh-norms 2.0）

## 只做 AGENTS.md

插件只维护 `AGENTS.md` 的模板区块和 `norms:rules` 规则区块；不注册 Python 审计、会话根文档或 toolkit 工具。

## 模板

- 工作区模板：`assets/AGENTS.md`，写入工作区根。
- 项目模板：`assets/project-AGENTS.md`，由 `norms_project action=ensure` 写入项目目录。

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

`norms:index` 只输出规则顺序、`AGENTS.md` 路径与主题名，不内联主题正文。详细内容由 agent 在需要时调用 `norms_read`。

## 边界

- 不写凭据、机器私有路径；这些放 `AGENTS.local.md`。
- 不自动改写已有项目 `AGENTS.md`；`norms_project ensure` 遇到已存在文件会返回 `exists: true, changed: false`。
