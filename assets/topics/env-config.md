# 环境配置方法

## DSH

- `DSH_HOME` 默认 `~/.dsh`；profile 目录在 `~/.dsh/profiles/<profile>/`。
- 组合配置优先改 `cordis.patch.yml`，不要直接改 `cordis.yml`。
- 修改前备份；修改后用 `dsh_doctor` 或插件自检确认。

## 环境变量

- 常见名称：`DEEPSEEK_API_KEY`、`ARK_API_KEY`、`SCNET_API_KEY`、`AMD_API_KEY`、`COMMANDCODE_API_KEY`。
- 只记录变量名与用途，不记录值。

## 凭据

- 需要账号、API Key、Token、恢复码时，用侧边栏「凭据保险箱」读取元数据；明文只留在浏览器内。
- 不把凭据写进仓库、`AGENTS.md`、脚本、日志或 `.dsh` 配置的明文值。

## 机器私有信息

- 本机路径、用户名、代理、端口等放 `AGENTS.local.md`；不入库、不进公共区、不进记忆库。

## 修改顺序

1. 读当前配置
2. 备份
3. 最小改动
4. 验证（doctor/自检/一次实际调用）
5. 在 `更改记录.md` 记录变更
