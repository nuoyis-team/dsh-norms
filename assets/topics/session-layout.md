# 会话与 common 目录布局

## 根工作区（`C:\Users\nuoyi\Documents\deepseek-harness`）

```
deepseek-harness/
├── AGENTS.md               # 根规则
├── common/                 # 所有工作区共享
│   ├── README.md
│   ├── config/             # 公共配置
│   ├── lib/                # 公共库（如 pypub）
│   ├── mcp/                # MCP server / 工具
│   ├── scripts/            # 可复用脚本
│   ├── tests/              # 公共测试
│   └── templates/session/  # 会话模板
└── <工作区>/               # Automation、fix、homework 等
```

## 工作区

```
<工作区>/
├── AGENTS.md
├── common/                 # 本工作区共享（结构与根 common 相同）
│   ├── README.md
│   ├── config/
│   ├── lib/
│   ├── mcp/
│   ├── scripts/
│   └── tests/
└── session/
    └── <会话名>/           # 每个会话一个目录
```

## 会话目录（模板）

```
<会话名>/
├── AGENTS.md               # 本会话专属规则（从模板复制后填写）
├── README.md               # 会话说明 / 最终交付索引
├── SESSION.md              # 目标、要求、输入、输出、进度、决策（压缩恢复用）
├── inputs/
│   ├── 代码/               # 用户提供的源码
│   └── 文档/               # 用户提供的文档/资料
├── .tmp/                   # 临时工作区，完成后清理
│   ├── java/
│   ├── nodejs/
│   ├── python/
│   └── build/
│       └── src/
│           ├── images/
│           ├── logs/
│           ├── pdf/
│           └── scratch/
├── 文档/                   # 最终交付文档（按需）
├── 代码/                   # 最终交付代码（按需）
└── 图/                     # 最终交付图片（按需）
```

## 规则

- `.tmp` 只放中间产物；完成后删掉不必要的文件（构建缓存、临时日志、试稿）。最终交付物不要留在 `.tmp`。
- 公共能力只写一份：先查根 `common/`，再查工作区 `common/`；新写的可复用代码回写到对应 `common/`。
- 会话 `SESSION.md` 至少包含：目标、要求、输入、输出、进度、待办、关键决策。
- 新会话直接从 `common/templates/session/` 复制骨架，不要手建散乱目录。
## 缓存清理

- `.tmp` 是唯一的临时/工具目录（旧式工具目录已并入）。
- 每次会话结束运行 `python common/scripts/clean_session_cache.py <会话目录>`，强制删除 `__pycache__`、`node_modules`、`.venv`、`dist`、`build` 缓存、`*.log`、`*.tmp` 等；源码与最终交付物保留。

