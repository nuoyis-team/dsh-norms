# 规范主题索引

按需读取，不要一次全部读入上下文。用法：`norms_read(topic="<名称>")`。

| topic | 内容 |
|---|---|
| `workflow` | 能力顺序、交付前自检、会话流程、规则落盘、上下文压缩 |
| `template-fill` | 用户模板文件只读、只填写、保格式、版面不确定先问 |
| `folder-format` | 工作区、项目、会话目录结构、根目录约束与禁止写入的系统根目录 |
| `session-layout` | 根/工作区 `common` 与会话 `inputs/.tmp/SESSION.md` 模板 |
| `mirror-sources` | npm、pnpm、pip、uv、cargo、apt、Git 镜像源配置格式 |
| `env-startup` | PowerShell、Python、Node、Java、虚拟环境与 DSH 启动方式 |
| `env-config` | 环境变量、配置文件、凭据与机器私有信息边界 |
| `session-outputs` | 会话产出分桶、命名与交付格式 |
| `release` | GitHub Actions + npm Trusted Publishing 发布流程 |
