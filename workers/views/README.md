# 博客文章阅读量

文章详情页的 `ViewCount.astro` 在 Astro 的 `astro:page-load` 事件中调用 Worker 的 `POST /views?post=<slug>`。数据库按文章路径保存累计浏览次数，每次页面访问执行一条原子 SQL 更新并返回最新值。站内跳转会重新计数，单次页面加载只发送一次请求。计数失败时在文章页隐藏阅读量。

Cloudflare 资源为 `stephenfang-blog-views`（Worker 和 D1）。接口仅接受本站来源，针对同一来源 IP 做每分钟 30 次的基础限流。计数表仅保存文章路径与累计次数。

## 维护

在 `workers/views` 目录执行以下命令。

```bash
npm ci
npm test
npx cf auth whoami
npx cf workers types
npx cf deploy --dry-run
npm run deploy
```

新增数据库迁移后执行 `npx cf d1 migrations apply 7fb41e25-0019-400f-8e0a-b97b058da934`，再部署 Worker。

GitHub Pages 部署工作流已经设置 Worker 的公开接口地址。本地调试时，先执行 `npx cf d1 migrations apply 7fb41e25-0019-400f-8e0a-b97b058da934 --local`，然后执行 `npm run dev`。在博客根目录使用 `PUBLIC_VIEW_COUNT_API=http://127.0.0.1:8787/views pnpm dev` 启动 Astro。未配置时本地文章不显示阅读量。

D1 数据可在 Cloudflare 控制台查看，也可通过 `npx wrangler d1 export stephenfang-blog-views --remote --output=views.sql` 导出备份。`0002_backfill_web_analytics.sql` 回填了 2026-06-22 至 2026-12-22（UTC）的 Cloudflare Web Analytics 历史浏览量。数据来自六段 GraphQL 查询，按现行文章 URL 匹配，包含 66 篇文章共约 8,550 次阅读。Cloudflare 历史数据采用自适应采样，阅读量初始值为估算值。旧 Hexo 地址和文章列表未计入，旧 LeanCloud 数据尚未迁入。
