# Changelog

## [Unreleased]

- feat(search): highlight matched terms, load results in pages of 20, and index the 7 missing list pages
- feat(versions): add interactive version diff between any two releases and refresh wiki page count to 1871
- feat(factions): add faction overview page covering 12 nations, unit counts and representative equipment
- feat(scenarios): add searchable 324-scenario index with map/nation/year filters and global wiki navigation
- fix(wiki): make wide index tables horizontally scrollable on mobile (390/480 px)
- feat(maps): add Chinese summaries and terrain notes for all 36 maps and sync the map index
- feat(home): add 安装教程 / 更新日志 / 翻译进度 sections (§08–§10) with field-manual styling; renumber 翻译组 to §11 and add nav anchors
- refactor(showcase): merge 装备展示馆 into 单位维基 (Units.html#showcase); remove standalone Showcase.html, sidebar/home separate link and search entry; keep data-driven gallery filters inside Units
- feat(preview): add top/side preview for all 856 illustrated units — 716 composite top views (604 vehicles hull+turret, 112 AT guns base+gun) generated from game assets, side views kept; entry pages show paired TOP VIEW / SIDE VIEW panels; showcase cards show top+side thumbnails and viewer cycles both views
- style(theme): switch site theme color to #858177 (accent-deep #625f57, accent-hi #b3afa4) across wiki and home page
- feat(showcase): add 装备展示馆 (Showcase.html) with 892 illustrated units & maps, category/country filters, live search, 48-item paging and big-image viewer with prev/next navigation
- feat(viewer): add universal image lightbox `viewer.js`; clicking any entry illustration or thumbnail in the wiki opens the enlarged view (Esc/←/→ supported)
- feat(home): add Showcase entry callout on Home/index and Showcase link in the sidebar link box across all pages; add Showcase to search index and WikiBuilder asset copies
- refactor(wiki): rebuild the five hub pages as field-manual pages — manual TOC on Home, real nation/type statistics on Units (12 nations, 1,093 units + 728 weapons, vehicle and weapon type breakdowns), structured 7-section Mechanics reference with data-field cross-reference, 24-version history with stat band, and Modding directory/compatibility tables; extend Maps intro with 36 maps / 324 scenarios stats
- feat(wiki): restructure wiki navigation into five top-level sections — 单位维基 / 地图维基 / 机制维基 / 历史版本 / 模组文档 — and add Units, Mechanics, Versions, Modding hub pages plus updated Home/index directory cards
- chore(wiki): sync new navigation and hub sources into `Wiki/*.md`, `WikiBuilder/HtmlSite.c` (NavItems, grouped active highlight, embedded CSS) and `WikiBuilder/WikiPages.c`, update search index to 1862 entries
### Added

- feat(wiki): add illustrated thumbnails to vehicle / AT gun / infantry / aircraft / map index tables (604+112+81+59+36 rows, lazy-loaded) via `WikiBuilder/EnhanceLists.py`
- feat(wiki): add millennium-style static wiki site (1865 pages, 892 images) generated from Firefight game data by WikiBuilder, linked from desktop icon
- feat(site): add Win98-style home page with release info, group profile, teams, QQ groups, partners and license
- docs: add README and docs/Flow.md

### Changed

- style(site): bundle and switch display/heading type to Oswald (latin) and labels/captions to Courier Prime typewriter mono across home and wiki; keep Chinese body serif fallback
- style(site): rename the site to “Firefight交战 中文网站” across the home page brand/`<title>`, the wiki header, page titles, Wiki home heading, generator templates and Markdown sources
- feat(site): use the Steam edition's own icon (`icon128.png`, multi-size `favicon.ico`) as favicon and header mark on the home page and all 1865 wiki pages; `WikiBuilder/HtmlSite.c` now copies `favicon.ico` and emits the icon links
- style(home): use the WWII infantry photograph (`wiki/images/HeroPhoto.jpg`) as the hero background, replacing the pixelated campaign map; retuned dark gradient so the photo reads behind the copy without hurting legibility
- style(home): remove the Tiger Ausf H1 hero card, shift hero copy to the right half and right-align it, exposing the advancing infantry on the left
- fix(site): drop Steam-specific wording across home and wiki; use platform-neutral copy (多端互通, 游戏安装目录, 商店页面)
- fix(site): correct FFCTG copyright years to 2025–2026 across home and all wiki pages; mark Firefight as cross-platform multiplayer (PC/mobile, 多端互通)
- style(site): unify the wiki sub-site with the field-manual look (paper grain, ink rules, Bahnschrift headings, mono labels, hard-shadow frames)
- feat(wiki): add client-side instant search across all 1858 entries (`search-index.js` + `search.js`, shortcut `/`)
- feat(home): rebuild the home page as a WWII field manual (sections §01–§08, PLATE unit cards, in-game animated flag APNGs)
- chore(WikiBuilder): embed the unified stylesheet, inject search scripts and copy search assets in HtmlSite.c
- chore(deploy): migrate working copy and static server to the cloud VM (port 8766)
- style(wiki): switch wiki site to a clean modern millennium-homepage look (cool gray + orange), drop visitor counters, IE badge and welcome ticker
- style(site): restyle release page to match the wiki (shared palette, header, sidebar, tables, footer) and link both ways
- feat(site): make the home page a Firefight game introduction (overview, features, content scale, version info) followed by the Chinese edition and FFCTG sections
- chore(pages): deploy the site with a GitHub Actions Pages workflow
- **3D 受击模型与数据补全**：604 个车辆条目页新增「3D 受击模型」区块，使用本地打包的 three.js（`vendor/three.min.js`）车体 / 战斗室 / 炮塔均以自身高度中线为界分别应用上部与下部装甲倾角（车体与战斗室按上下面倾角折面，炮塔分段圆壳；无炮管），圆柱炮塔 + 前方 22.5°、1/3 炮塔高度居中的炮盾；按装甲厚度 25–200 mm 采用纯绿（120°）经蓝（240°）、紫（285°）到纯红（360°）的平滑色阶（低于 25 取绿、超过 200 取红）并配连续渐变图例，选中受击面橙色高亮，支持拖拽旋转、滚轮缩放、悬停与点击受击面查看厚度 / 倾角 / 等效厚度，附部位列表、图例、全重 / 外形尺寸 / 最厚部位统计与自动旋转 / 重置视角；`armor-data.js` 收录全部 604 辆、8,751 条装甲记录；各车辆「装甲」表补充「等效厚度（计算）」列与计算说明（`厚度 ÷ cos(|倾角|)`，仅供对比）；`WikiBuilder/HtmlSite.c` 同步拷贝 `armor-data.js`、`armor-viewer.js` 与 `vendor/`。
