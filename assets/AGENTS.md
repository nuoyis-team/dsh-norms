<!-- norms:template:begin -->
# 工作区约定

本文件由 dsh-norms 维护，只保留最小核心；详细规范按需读取，不要一次性展开。

## 规则顺序

1. 用户当前指令
2. 本文件
3. 项目 `AGENTS.md`
4. 项目 `toolkit/README.md`
5. `session/<会话名>/ROOT.md`

## 核心规则

- 用户当前指令优先；旧规范、记忆或交接单不得覆盖用户的新要求。
- 交付物放 `session/<会话名>/`：文档进 `生成文档/`，最终代码进 `生成代码/`，图片进 `图/`，脚本与中间产物进 `工具包/<语言>/<操作>/`。
- 根目录只允许 `AGENTS.md`、`更改记录.md` 和目录。
- 公共 Python 改动前先 `norms_py_audit`；严格大于阈值才 `norms_py_register`，细节读 `public-python`。
- 长期生效的总规则用 `norms_rule`（或 `/rule`）写入下方“追加总规则”。

## 规范主题

按需读取：先 `norms_read(topic="index")` 查看目录，再读取具体主题：

- `folder-format`：文件夹结构、命名、根目录约束
- `mirror-sources`：npm / pnpm / pip / uv / cargo 等镜像源格式
- `env-startup`：PowerShell、Python、Node、Java、虚拟环境与 DSH 启动方式
- `env-config`：环境变量、配置文件、凭据与机器私有信息边界
- `public-python`：公共 Python 审计与登记
- `toolkit`：pypub / toolkit 复用顺序
- `session-outputs`：会话产出分桶与交付格式
- `release`：发布流程
<!-- norms:template:end -->

## 追加总规则（norms 维护）

<!-- norms:rules:start -->
<!-- norms:rules:end -->
