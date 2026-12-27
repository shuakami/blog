# Shuakami Blog

## 本地预览

在 blog 目录下使用 Node.js 22 和 npm。先运行 `npm ci`，在 `.env.local` 中配置原有的 `REDIS_URL`，再运行 `npm run dev`，打开 http://localhost:3000 。安装依赖和获取远程字体时需要联网。

文章仍从 Redis 的 `obsidian:index` 和 `obsidian:post:<slug>` 读取。没有文章记录时，首页显示空状态。GitHub 数据可选配 `GITHUB_TOKEN`。压缩包中未包含环境变量、数据库、依赖目录和构建缓存。

## 夏天的入口

- 点音乐页的唱片或 404 页的照片，即可展开夏日湖畔。
- 点击天空放纸飞机，点击湖面泛起涟漪。右上角依次是暂停、重播、保存当前画面和返回。按 Esc 可退出。
- 资源页读取原站资源库，点“查询城市”从 GitHub 在线读取城市代码，在页内搜索栏按地名或代码查询，方向键选择，回车复制。壁纸条目支持下载横竖两种壁纸。Canvas 原始画面按整数像素放大后输出 PNG，保留像素边缘。
- 游戏页默认显示游戏截图，可左右滑动或点两侧的箭头换图，点大图放大或用“纪念物”切换视图。预告片由文字区按钮打开。截图来源见 public/game-stills/sources.json。歌单沿用原数据源。朋友头像使用本地快照，更新时替换 public/friends/assets/avatars 下的对应文件。

画面和交互组件在 src/components/summer/，样式在 src/app/style/summer.css。

## 交互

- 朋友页点头像或昵称查看个人资料，点域名访问网站。文章归档按年份分组，手机文章页可以展开目录。设计收藏在桌面端每行三张，窄屏两张。点击原图可查看大图，再次点击阅读设计笔记，方向键切换，Esc 返回。

- 作品页保留 /works#kkp 和 /works#uapi 的定位方式，点击名称或展品进入 /works/kkp 或 /works/uapi 等内页。
- 关于页以文字展示个人简介、联系方式、开源数据和常用工具。
- 作品图由 CSS、SVG 和 Canvas 组合绘制，鼠标移入时轻微倾斜。项目详情中保留原站和仓库链接。

## 修改入口

首页和作品在 src/components/pocket/，主要动效在 src/app/style/motion.css。关于页的文字在 src/app/about/page.tsx，样式在 src/app/style/album.css。

内页的布局和排版集中在 src/app/style/pages.css、src/app/style/folio.css 和 src/app/style/leaves.css。作品详情在 src/components/pocket/Casebook.tsx，朋友列表在 src/components/summer/Letter.tsx，游戏纪念物在 src/components/summer/Ticket.tsx，城市索引在 src/components/resources/Atlas.tsx。游戏页使用的 Anton 和 Caveat 字体及其许可证均位于 public/print。

## 素材说明

- 音乐页的签名在 src/components/about/Prints.tsx。
- Darf 的线稿头像由渊箱绘制，来自 [个人主页](https://xiaoxian.org/) 标注为 Darf 的[原图](https://static.xiaoxian.org/Darf.jpg)。
- 作品插画入口在 src/components/pocket/Artwork.tsx。项目图墙不依赖产品截图。设计收藏的原图地址和作者信息在 src/app/designs/designs-data.json 中。前 36 张缓存在 public/designs，其余图片需要联网加载。
- 页面宽度、边距和响应式导航见 src/app/style/studio.css。自带的界面图标摘自 Kubai Icons 0.35.2 的 Two-tone 和 Layered 系列，见 src/components/Kubai.tsx 和 KUBAI-LICENSE。

## 字体和切换条

- 中文使用本地 Noto Serif SC 可变字体。首页常用字从 `public/type/front.woff2` 预加载，其他字形按 `src/app/style/song.css` 的区段加载。英文和数字保留 Inter，字体许可见 `public/type/Song-OFL.txt`。
- 首页、作品和资源分类共用 `src/components/shell/GlassSwitch.tsx`，支持点按、拖动和键盘方向键。底部切换条在滚动和按下时动态调整透光度与背景模糊，样式在 `src/app/style/glass.css` 中调整，系统开启减少动态效果时直接切换选项。

搜索页可用键盘上下键在结果之间移动，按 Enter 打开，按 Esc 清空。资源页的 Commands 和 Designs 可在列表中展开、收起，也可用 Open 查看详情。

## 关于、资源和作品

关于页沿用早期中文自述，首段的按钮和猫在 src/components/about/ButtonLine.tsx。作品墙和详情通过 src/components/pocket/useWorkMotion.ts 记录被选中作品的位置，点击 Works 可回到相应作品。资源分类在视口底部，复用首页的切换条。这些页面的补充样式见 src/app/style/orbit.css。

## 朋友、搜索和游戏

- 朋友页的头像、链接及备注在 `src/app/friends/data.ts`。列表与详情共用 `src/app/friends/layout.tsx`，头像位置与小猫的移动由 `src/components/summer/Letter.tsx` 控制。
- 搜索页从 `/api/search` 获取文章，在浏览器本地匹配作品、游戏和朋友。可复制带有 `?q=` 的链接。游戏结果会跳到对应短评。
- 游戏文字与平台链接见 `src/app/games/games.ts`。截图编号与游戏顺序对应，见 `src/app/games/stills.ts`。点击预告片旁的小图切换主图。Steam 和 Xbox 标志来自 Font Awesome Free 5.15.4，作者 Fonticons, Inc.，依据 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用，来源见 [Font Awesome](https://fontawesome.com/)。其余操作图标沿用 Kubai。
