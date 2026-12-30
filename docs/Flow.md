# Flow

## Repository Layout

```mermaid
flowchart LR
  Root["firefightcn"] --> Index["index.html"]
  Root --> Readme["README.md"]
  Root --> Changelog["CHANGELOG.md"]
  Root --> Docs["docs/"]
  Docs --> Flow["docs/Flow.md"]
```

| 路径 | 作用 |
|---|---|
| `index.html` | 主页，单文件；CSS 与 JavaScript 内联 |
| `README.md` | 站点说明、修改方法与许可 |
| `CHANGELOG.md` | 更新日志 |
| `docs/Flow.md` | 本文件：结构、发布方式、待完成项 |

## Build Outputs

无构建产物。`index.html` 是手写的单文件页面，由 GitHub Pages 从 `main` 分支根目录直接发布到 `https://biancaoaawa.github.io/firefightcn/`。仓库里没有生成文件、依赖目录或临时物。

## TODO

```mermaid
flowchart LR
  T1["待完成：配置外部网盘下载链接（影响：主页下载按钮与桌面图标只弹提示）"]
  T2["待完成：更新日志、翻译进度、安装教程等其他栏目（影响：主页目前只有发布信息与翻译组介绍）"]
```
