# 公共 Python 审计与登记

## 流程

1. 新写或改动公共 Python 前调用 `norms_py_audit`。
2. 公共性严格大于阈值（默认 85）才允许 `norms_py_register`。
3. 只登记 `python-public/` 下的模块；`__init__.py` 不登记。
4. 登记只在 `更改记录.md` 记一行路径、分数、时间，不复制 API。

## 评分维度

- api：公开 `def` / `class` / 公开常量
- doc：公开函数与类的 docstring 比例
- portability：绝对路径、用户目录、工作区字面量、顶层执行
- param：公开函数参数化程度
- sideEffect：顶层副作用

## 原则

公共性衡量“第二个项目能否直接复用”，不衡量代码正确性。低于阈值的差异写成现有资产的增量，不新起一份近似副本。
