# 环境启动方式

## Windows PowerShell

- DSH 进程可能仍用 Windows PowerShell 5.1；需要 PowerShell 7 时写全路径。
- 执行策略禁止 `.ps1` 时，用 `-ExecutionPolicy Bypass` 或 `[scriptblock]::Create((Get-Content 文件 -Raw))`。
- 保存含中文的脚本时优先 UTF-8 with BOM（PS 5.1）。

## Python

- 优先使用项目虚拟环境：`.venv\Scripts\python.exe`。
- 没有虚拟环境时使用 DSH 内置 Python；具体路径见 `AGENTS.local.md`。
- 运行用 `python -m <module>`，便于确认实际解释器。

## Node / pnpm

- Node 用 `node --version` 确认；pnpm 与 Node 版本配套。
- 全局安装前先看项目 `package.json` 的 `packageManager`。

## Java

- 用 `java -version` 确认；需要固定版本时写全 `JAVA_HOME` 与实际路径。

## DSH

- 桌面端由 Electron 应用管理 `desktop` profile；不要用 CLI 重复启动桌面 profile。
- Web profile 可用 `dsh --profile web` 启动；端口冲突时先查占用进程。
- 插件/配置改动后按插件要求重启或依赖 HMR，不默认重启用户的桌面应用。

## 原则

- 先探测再启动；命令失败先看退出码与 stderr。
- 不在脚本里硬编码机器路径；机器私有路径写在 `AGENTS.local.md`。
