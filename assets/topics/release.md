# 发布流程

- 发布走 GitHub Actions + npm Trusted Publishing（`.github/workflows/publish.yml`，推 `v*` tag）。
- 不存 `NPM_TOKEN`，不手工 `npm publish`。
- 发布前确认版本号、`npm pack --dry-run`、tag 与 `package.json` 一致。
- 发布后在插件市场索引里更新 `source.commit`，并给仓库加 `dsh-plugin` topic。
