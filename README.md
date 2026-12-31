# firefightcn

交战中文翻译组（FFCTG）发布页：<https://biancaoaawa.github.io/firefightcn/>

交战 Wiki（二战军用技术手册风，与主页统一）：<https://biancaoaawa.github.io/firefightcn/wiki/>

单文件静态站点。`index.html` 内联 CSS 与 JavaScript，由 GitHub Pages 从 `main` 分支根目录直接发布，无构建步骤。

## 修改

- 下载链接：`index.html` 脚本里的 `DOWNLOAD_URL`。留空时下载按钮下方显示“下载地址尚未公布”提示；填入外部网盘地址后即可跳转。
- 页面文案与栏目：直接改 `index.html`。

## 目录

| 路径 | 说明 |
|---|---|
| `index.html` | 主页：《交战》（Firefight）游戏介绍（简介、特色、内容规模、版本信息）+ 中文版发布、安装教程、更新日志、翻译进度与翻译组信息，二战军用技术手册风，与 Wiki 互相链接 |
| `wiki/` | 交战 Wiki 静态站点：1871 页、892 张游戏图片、站内即时搜索（`search.js` + `search-index.js`，快捷键 `/`）、车辆/火炮/步兵/飞机/地图列表页缩略图（由 `WikiBuilder/EnhanceLists.py` 后处理生成），与主页共用同一套纸面/墨线/橙标手册风样式；页面由 C 工具 WikiBuilder 从《交战》游戏数据批量生成 |
| `docs/Flow.md` | 仓库结构、发布方式与待完成项 |
| `CHANGELOG.md` | 更新日志 |

## 限制

- 主页已包含游戏简介、特色、单位图鉴、战场地图、内容规模、版本信息、中文版发布、安装教程、更新日志、翻译进度与翻译组栏目。
- 安装包走外部网盘，仓库内不存放安装包。

## 许可

除另有说明外，交战中文翻译组（FFCTG）原创并有权单方许可的翻译内容、社区整理内容、文学内容、公告文案及宣传文案，采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 许可。第三方内容、游戏官方素材、模组原始文件及用户保留权利的内容，按原始许可或相关协议处理。
