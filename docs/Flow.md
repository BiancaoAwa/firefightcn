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
| `wiki/` | 交战 Wiki 静态站点（千禧年个人主页风格），由本地 C 工具 WikiBuilder 生成后整体拷入 |
| `docs/Flow.md` | 本文件：结构、发布方式、待完成项 |
| `.github/workflows/pages.yml` | 把仓库根目录上传为 Pages 制品并部署 |

## Build Outputs

无构建产物。`index.html` 是手写的单文件页面。推送到 `main` 后，`.github/workflows/pages.yml` 把仓库根目录作为 Pages 制品上传并部署到 `https://biancaoaawa.github.io/firefightcn/`。仓库里没有生成文件、依赖目录或临时物。

## TODO

```mermaid
flowchart LR
  T1["待完成：配置外部网盘下载链接（影响：主页下载按钮与桌面图标只弹提示）"]
  T2["待完成：更新日志、翻译进度、安装教程等其他栏目（影响：主页目前只有发布信息与翻译组介绍）"]
```
