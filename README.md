# Shuakami Blog

"V，无名小卒，还是名扬天下！"

## 季节主题

在 Vercel 项目环境变量中设置 `SITE_SEASON`，重新部署后全站生效。默认 `winter` 开启冬日飘雪，`off` 或未知值关闭。音乐播放器保持独立背景。访客没有切换入口。

新增季节时，在 `src/components/seasons/` 添加独立组件，在 `LayoutClient.tsx` 的 `seasons` 中注册对应的动态导入。
