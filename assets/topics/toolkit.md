# 工具复用顺序

1. 先查 `python-public/pypub/`，有就直接 import。
2. 没有再查项目 `toolkit/`。
3. 两边都没有，才在 `toolkit/<语言>/<操作>/` 新建。
4. 只有第二个项目也复用时，才把通用部分提升到 `python-public/pypub/`，并通过 `norms_py_audit` / `norms_py_register` 登记。

一次性脚本放 `session/<会话名>/工具包/<语言>/<操作>/`，不要放公共区。
