/**
 * Markdown生成模块
 */
import dayjs from 'dayjs';
import type { Article } from './types.js';
import { DESCRIPTION_MAX_LENGTH } from './config.js';

/**
 * 从标题生成简要描述（fallback）
 */
function generateFallbackSummary(title: string, source: string): string {
  if (source === 'Hacker News') {
    if (title.startsWith('Show HN:')) {
      return `来自 Hacker News 的项目分享：${title.replace('Show HN:', '').trim()}`;
    }
    if (title.startsWith('Ask HN:')) {
      return `来自 Hacker News 的社区讨论：${title.replace('Ask HN:', '').trim()}`;
    }
    return `来自 Hacker News 的热门讨论`;
  }
  return '点击查看原文';
}

/**
 * 清理描述文本，去除无用信息
 */
function cleanDescription(desc: string): string {
  if (!desc || desc.trim() === '') {
    return '';
  }

  // 去除HTML标签
  let clean = desc.replace(/<[^>]*>/g, '').trim();

  // 按行处理，去除无用的元数据行
  const lines = clean.split('\n');
  const filteredLines = lines.filter(line => {
    const trimmed = line.trim();
    // 跳过纯元数据行
    if (/^Article URL:/i.test(trimmed)) return false;
    if (/^Comments URL:/i.test(trimmed)) return false;
    if (/^Points:\s*\d+$/i.test(trimmed)) return false;
    if (/^Score:\s*\d+$/i.test(trimmed)) return false;
    if (/^#\s*Comments:\s*\d+$/i.test(trimmed)) return false;
    if (/^Posted by/i.test(trimmed)) return false;
    if (/^Link to the comment:/i.test(trimmed)) return false;
    // 跳过纯URL行
    if (/^https?:\/\/\S+$/.test(trimmed)) return false;
    return true;
  });

  clean = filteredLines
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  return clean;
}

/**
 * 截取描述文本
 */
function truncateDescription(desc: string, title: string, source: string, maxLen = DESCRIPTION_MAX_LENGTH): string {
  const clean = cleanDescription(desc);

  // 如果清理后没有有意义的内容，使用fallback
  if (clean.length < 10) {
    return generateFallbackSummary(title, source);
  }

  if (clean.length <= maxLen) {
    return clean;
  }

  // 在合适的位置截断（优先在句号、逗号、空格处截断）
  const truncated = clean.slice(0, maxLen);
  const lastPeriod = Math.max(truncated.lastIndexOf('.'), truncated.lastIndexOf('。'));
  const lastComma = Math.max(truncated.lastIndexOf(','), truncated.lastIndexOf('，'));
  const lastSpace = truncated.lastIndexOf(' ');

  // 找到最合适的截断点
  const breakPoint = Math.max(lastPeriod, lastComma, lastSpace);

  if (breakPoint > maxLen * 0.6) {
    return truncated.slice(0, breakPoint + 1).trim() + '...';
  }

  return truncated + '...';
}

/**
 * 生成文章卡片
 */
function generateArticleCard(article: Article): string {
  const pubDate = dayjs(article.pubDate).format('YYYY-MM-DD HH:mm');
  const desc = truncateDescription(article.description, article.title, article.source);

  let card = `### [${article.title}](${article.link})`;
  card += `\n> ${desc}\n\n`;
  card += `- 📅 ${pubDate} | 📡 来源：[${article.source}](${article.sourceUrl})\n\n`;

  return card;
}

/**
 * 生成来源统计表格
 */
function generateSourceStats(articles: Article[]): string {
  // 统计每个来源的文章数
  const sourceCounts = new Map<string, { count: number; url: string }>();

  articles.forEach(article => {
    const existing = sourceCounts.get(article.source);
    if (existing) {
      existing.count++;
    } else {
      sourceCounts.set(article.source, {
        count: 1,
        url: article.sourceUrl
      });
    }
  });

  // 生成表格
  let table = '| 来源 | 文章数 | RSS地址 |\n';
  table += '|------|--------|--------|\n';

  sourceCounts.forEach((value, key) => {
    table += `| ${key} | ${value.count} | [链接](${value.url}) |\n`;
  });

  return table;
}

/**
 * 生成完整的日报
 */
export function generateDailyReport(articles: Article[]): string {
  const now = dayjs();
  const dateStr = now.format('YYYY-MM-DD');
  const timeStr = now.format('HH:mm');

  // 统计信息
  const sourceCount = new Set(articles.map(a => a.source)).size;
  const articleCount = articles.length;

  // 构建Markdown
  let markdown = `# AI新闻日报 - ${dateStr}

> 📊 共收录 **${articleCount}** 篇文章，来自 **${sourceCount}** 个信息源
> 🕐 生成时间：${dateStr} ${timeStr}

---

## 📰 今日文章

`;

  // 添加文章卡片
  articles.forEach(article => {
    markdown += generateArticleCard(article);
  });

  // 添加来源统计
  markdown += `---

## 📊 来源统计

${generateSourceStats(articles)}
`;

  return markdown;
}
