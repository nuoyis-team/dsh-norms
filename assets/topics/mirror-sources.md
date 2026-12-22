# 镜像源格式

只记录配置文件位置与格式，不写凭据。优先项目级配置，其次用户级；改动前先备份。

## npm / pnpm

- 文件：项目或用户目录的 `.npmrc`
- 格式：`registry=https://registry.npmjs.org/`
- pnpm 遵循 `.npmrc`；`pnpm-workspace.yaml` 管 workspace，不放镜像凭据。

## pip

- 文件：Windows `%APPDATA%\pip\pip.ini`，类 Unix `~/.config/pip/pip.conf`
- 格式：
  ```ini
  [global]
  index-url = https://pypi.org/simple
  extra-index-url = https://<mirror>/simple
  ```

## uv

- 环境变量：`UV_INDEX_URL`、`UV_DEFAULT_INDEX`
- 项目配置：`pyproject.toml` 的 `[tool.uv]` 或 `uv.toml`

## cargo

- 文件：`~/.cargo/config.toml`
- 格式：
  ```toml
  [source.crates-io]
  replace-with = "mirror"

  [source.mirror]
  registry = "sparse+https://<mirror>/index/"
  ```

## apt

- 文件：`/etc/apt/sources.list` 或 `/etc/apt/sources.list.d/*.list`
- 新格式：`/etc/apt/sources.list.d/*.sources`（Deb822）

## Git / GitHub

- 文件：`~/.gitconfig`
- 格式：
  ```ini
  [url "https://<mirror>/"]
      insteadOf = https://github.com/
  ```

## 校验

`npm config get registry`、`pip config list`、`cargo config get`、`git config --global --get-regexp url`。
