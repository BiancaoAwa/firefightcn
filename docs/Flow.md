# Flow

## Repository Layout

```mermaid
flowchart LR
  Root["firefightcn"] --> Index["index.html"]
  Root --> Readme["README.md"]
  Root --> Changelog["CHANGELOG.md"]
  Root --> Nojekyll[".nojekyll"]
  Root --> Docs["docs/"]
  Root --> Wiki["wiki/"]
  Root --> Workflows[".github/workflows/"]
  Docs --> Flow["docs/Flow.md"]
  Workflows --> Pages["pages.yml"]
```

| 路径 | 作用 |
|---|---|
| `index.html` | 主页，单文件；CSS 与 JavaScript 内联 |
| `README.md` | 站点说明、修改方法与许可 |
| `CHANGELOG.md` | 更新日志 |
| `.nojekyll` | 跳过 Jekyll 处理 |
| `wiki/` | 交战 Wiki 静态站点（二战军用技术手册风，与主页统一）：1871 个 HTML 页、`style.css`、`images/`，以及站内即时搜索 `search.js` + `search-index.js`，由本地 C 工具 WikiBuilder 生成后整体拷入 |
| `docs/Flow.md` | 本文件：结构、发布方式、待完成项 |
| `.github/workflows/pages.yml` | 把仓库根目录上传为 Pages 制品并部署 |

## Build Outputs

无构建产物。`index.html` 是手写的单文件页面；Wiki 页面的 `style.css` 内嵌在 `WikiBuilder/HtmlSite.c` 的 `SiteCss` 中，改动时需同时更新生成器源码，`search.js`/`search-index.js` 作为静态资源放在 `Wiki/` 暂存目录随生成流程一并拷贝；生成完成后运行 `python3 WikiBuilder/EnhanceLists.py firefightcn/wiki` 为列表页条目补上缩略图（`idx-table`/`thumb`）。推送到 `main` 后，`.github/workflows/pages.yml` 把仓库根目录作为 Pages 制品上传并部署到 `https://biancaoaawa.github.io/firefightcn/`。仓库里没有生成文件、依赖目录或临时物。

## TODO

```mermaid
flowchart LR
  T1["待完成：配置外部网盘下载链接（影响：主页下载按钮只显示“下载地址尚未公布”提示）"]
  Done["已完成：主页新增安装教程（§08）、更新日志（§09）、翻译进度（§10），翻译组顺延为 §11"]
```
- 历史版本页（`wiki/Versions.html` + `wiki/versions.js`）内置交互式版本对比：任选起止版本，统计跨越版本数、时间跨度与变化条目，并区分功能更新与纯修复版本。
