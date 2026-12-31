# 文件夹格式

## 禁止写入系统根目录

- Windows：禁止写入 `C:\` 根目录（以及其他盘符根目录，如 `D:\`、`E:\`）。
- macOS / Linux：禁止写入 `/` 根目录（以及挂载卷根目录）。
- 工作区、项目、会话、临时文件都必须落在用户目录 / 工作区内；如果当前目录就是系统根目录，拒绝写入并告知用户，不要在那里创建 `AGENTS.md`、`.norms/` 或任何文件。
- 插件自身的写入（根 `AGENTS.md`、`/rule`、`norms_project ensure`）已内置同样的拦截。

## 根工作区（deepseek-harness）

```text
deepseek-harness/
├── AGENTS.md
├── common/              所有工作区共享：config/lib/mcp/scripts/tests/templates
├── <工作区>/             Automation、default-workspace、fix、homework、Operations、project、test
├── Middleware/           公共中间件（只读保留）
└── workbench/            工具面板（只读保留）
```

根目录只允许 `AGENTS.md`、`common/`、各工作区目录、`Middleware/`、`workbench/`。运行时目录不改名、不移动。

## 工作区

```text
<工作区>/
├── AGENTS.md
├── 更改记录.md
├── common/              本工作区共享：config/lib/mcp/scripts/tests
├── session/             会话产出
│   └── <会话名>/
└── .norms/             norms 备份与内部状态
```

## 会话目录（模板）

```text
session/<会话名>/
├── AGENTS.md            会话专属规则（由 common/templates/session 复制）
├── README.md            会话说明 / 最终交付索引
├── SESSION.md           目标、要求、输入、输出、进度、决策
├── inputs/
│   ├── 文档/            用户提供的文档、任务书、资料
│   └── 代码/            用户提供的源码
├── .tmp/                临时工作区（完成后清理）
│   ├── java/
│   ├── nodejs/
│   ├── python/
│   └── build/src/{images,logs,pdf,scratch}
├── 文档/                最终交付文档（按需）
├── 代码/                最终交付代码（按需）
└── 图/                  最终交付图片（按需）
```

一次性产物和中间脚本放 `.tmp/`，不要留在会话根或 `文档/`。

## 命名

- 文件名使用中文或英文均可，避免 `\ / : * ? " < > |`。
- 生成物优先带日期或版本，便于回滚。
- 不把临时脚本、下载包、缓存放进根目录或最终交付目录。

> `.tmp` 是唯一的临时/工具目录，不再使用独立工具目录。
