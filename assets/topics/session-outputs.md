# 会话产出分桶与交付格式

| 内容 | 位置 |
|---|---|
| 用户输入文档、任务书 | `session/<会话名>/inputs/文档/` |
| 用户输入代码 | `session/<会话名>/inputs/代码/` |
| 最终文档、报告源文件 | `session/<会话名>/文档/` |
| 最终代码 | `session/<会话名>/代码/` |
| 最终图片（任意格式） | `session/<会话名>/图/` |
| 中间脚本、临时构建、日志、试稿 | `session/<会话名>/.tmp/<语言>/` 或 `.tmp/build/src/...` |
| 会话说明与交付索引 | `session/<会话名>/README.md` |
| 目标、进度、决策、遗留 | `session/<会话名>/SESSION.md` |

- 图片不转码、不改名；支持 png/jpg/jpeg/webp/gif/bmp/tif/tiff/heic/heif。
- 交付前把最终文件 `present` 给用户；中间文件不放进 `文档/`。
- 收尾时清理 `.tmp` 中不必要文件（构建缓存、临时日志、试稿）。
- `.tmp` 是唯一临时/工具目录；会话结束必须清理缓存（`__pycache__`、`node_modules`、`.venv`、`dist`、`*.log`、`*.tmp`）。
