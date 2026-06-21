# 🤖 AI新闻聚合器

自动抓取AI领域最新资讯，生成每日快报。

## 功能特点

- 📡 **多源聚合**: 从9个权威AI信息源抓取
  - **一级来源**（权威科技媒体）: TechCrunch AI、The Verge AI、MIT Technology Review、Wired AI、Ars Technica、VentureBeat AI
  - **二级来源**（官方博客）: AI News (Google)、OpenAI Blog
  - **三级来源**（社区讨论）: Hacker News
- ⏰ **智能过滤**: 只保留最近24小时的文章
- 🔗 **智能去重**: 基于链接和标题相似度去重，优先保留权威来源
- ⏰ **定时任务**: 支持每天早上9点自动生成日报
- 📊 **统计分析**: 展示来源分布和文章数量
- 📝 **Markdown输出**: 生成美观易读的日报格式
- 🔄 **重试机制**: 指数退避重试，提高抓取成功率
- 📝 **结构化日志**: 清晰的时间戳和进度显示

## 快速开始

### 安装依赖

```bash
npm install
```

### 配置 API Key（可选，用于AI摘要功能）

```bash
# 复制示例配置文件
cp .env.example .env

# 编辑 .env 文件，填入你的 Anthropic API Key
# ANTHROPIC_API_KEY=your-api-key-here
```

### 运行程序

```bash
# 一次性生成日报
npm start

# 定时任务模式（每天早上9点自动生成）
npm run schedule

# 开发模式（自动重启）
npm run dev
```

> 💡 **注意**：如果不配置 API Key，程序仍可正常运行，只是不会生成AI摘要。

## 输出示例

程序会在 `output/` 目录生成日报文件，格式如下：

```markdown
# AI新闻日报 - 2026-06-21

> 📊 共收录 **15** 篇文章，来自 **3** 个信息源
> 🕐 生成时间：2026-06-21 14:30

---

## 📰 今日文章

### [文章标题](https://...)
> 这里是文章摘要...

- 📅 2026-06-21 14:30 | 📡 来源：[TechCrunch AI](https://...)

---

## 📊 来源统计

| 来源 | 文章数 | RSS地址 |
|------|--------|--------|
| TechCrunch AI | 5 | [链接](https://...) |
```

## 定时任务

程序支持定时任务模式，每天早上9点自动生成日报：

```bash
npm run schedule
```

启动后：
- 立即执行一次日报生成
- 之后每天早上 9:00（北京时间）自动执行
- 按 `Ctrl+C` 停止程序

## 去重策略

程序实现了智能去重，优先保留权威来源：

1. **链接去重**: 相同URL的文章只保留一篇
2. **标题相似度去重**: 相似度超过70%的文章视为重复
3. **来源优先级**:
   - TechCrunch AI（最权威）
   - The Verge AI
   - MIT Technology Review
   - Wired AI
   - Ars Technica
   - VentureBeat AI
   - Hacker News（社区讨论）
4. **时间优先**: 相同来源时保留最新的文章

## 常见问题

### TechCrunch 抓取失败

TechCrunch 的 RSS 有时会因为以下原因失败：
- **临时网络问题**: 程序会自动跳过，不影响其他来源
- **请求频率限制**: 程序已设置合理的请求间隔
- **RSS 源变更**: 如果持续失败，可能需要更新 RSS 地址

**解决方案**: 程序设计为容错模式，单个来源失败不影响整体运行。如果某个来源持续失败，可以：
1. 检查网络连接
2. 稍后重试
3. 在 `src/config.ts` 中注释掉该来源

## 配置说明

在 `src/config.ts` 中可以修改：

- **RSS源列表**: 添加或删除信息源
- **时间范围**: 修改 `DEFAULT_HOURS` 参数
- **输出目录**: 修改 `DEFAULT_OUTPUT_DIR`
- **描述长度**: 修改 `DESCRIPTION_MAX_LENGTH`

## 数据来源

| 来源 | 类型 | 说明 |
|------|------|------|
| TechCrunch AI | 权威媒体 | 全球最知名的科技媒体之一 |
| The Verge AI | 权威媒体 | 知名科技媒体，深度报道 |
| MIT Technology Review | 权威媒体 | MIT旗下，技术深度分析 |
| Wired AI | 权威媒体 | 知名科技杂志 |
| Ars Technica | 权威媒体 | 技术深度报道 |
| VentureBeat AI | 行业媒体 | 专注AI和企业技术 |
| AI News (Google) | 官方博客 | Google AI官方动态 |
| OpenAI Blog | 官方博客 | OpenAI官方博客 |
| Hacker News | 社区讨论 | Y Combinator旗下技术社区 |

## 技术栈

- **TypeScript**: 类型安全
- **tsx**: 零配置运行
- **rss-parser**: RSS解析
- **dayjs**: 日期处理
- **fs-extra**: 文件操作
- **node-cron**: 定时任务
- **自定义重试机制**: 指数退避重试
- **结构化日志**: 清晰的时间戳和进度显示

## 项目结构

```
ai-news-aggregator/
├── src/
│   ├── index.ts          # 主入口
│   ├── config.ts         # 配置文件
│   ├── fetcher.ts        # 抓取模块
│   ├── parser.ts         # 解析模块
│   ├── generator.ts      # 生成模块
│   └── types.ts          # 类型定义
├── output/               # 输出目录
├── package.json
└── tsconfig.json
```

## License

MIT
