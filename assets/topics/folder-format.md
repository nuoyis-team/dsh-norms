# 文件夹格式

## 禁止写入系统根目录

- Windows：禁止写入 `C:\` 根目录（以及其他盘符根目录，如 `D:\`、`E:\`）；macOS / Linux：禁止写入 `/` 根目录（以及挂载卷根目录）。
- **不只是 `AGENTS.md`**：任何 AI / 子代理 / 脚本 / 工具都不得在系统根目录创建或写入任何东西，包括：
  - 安装、拷贝、解压运行时或工具（Node、Python、agent-browser 等不得落在 `C:\hclaw` 这类盘符根目录）；
  - 下载包、缓存、日志、临时文件、自测数据（如 `C:\selftest-data`）。
- 一律落在工作区或用户目录内：临时 / 自测数据进会话 `.tmp/<名字>/`；工具装到工作区 `toolkit/`、公共区或用户目录。
- 写路径前先验证：目标必须从工作区 / 会话相对路径解析，并确认解析结果仍在工作区内；`cd` 失败必须立即中止，禁止把失败拼接出的空值当路径，更禁止用 `/` 开头的字符串直接喂给 Windows 程序当输出目录。
- 反例（真实事故）：`OPSGUARD_DATA="$(cd ../.tmp && pwd -W)/selftest-data"` —— MSYS bash 不支持 `pwd -W`，变量变成 `/selftest-data`，Python 在 Windows 上解析成 `C:\selftest-data`，`mkdir -p` 就在 C 盘根目录建了 `logs\opsguard.log`。正确做法：先 `cd` 到会话目录，用相对路径 `.tmp/selftest-data`（或 Python 内 `Path(".tmp/selftest-data").resolve()`），再确认路径以工作区 / 会话目录开头。
- 脚本兜底：程序拿到自定义数据目录时应拒绝盘符根 / 系统根（解析后 `p.parent == p` 即根，直接报错退出），不要无条件 `mkdir -p`。
- 收尾自检：任务结束前检查工作区外（尤其 `C:\` / `/` 根目录、用户主目录）没有本次产生的文件；发现后移回会话目录或删除，并记录原因。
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
