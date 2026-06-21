/**
 * 解析模块 - 过滤、排序、去重
 */
import dayjs from 'dayjs';
import type { Article, FetchResult } from './types.js';
import { logger } from './logger.js';

/**
 * 来源权威性优先级（数字越小越权威）
 * 科技媒体 > 官方博客 > 行业媒体 > 社区讨论
 */
const SOURCE_PRIORITY: Record<string, number> = {
  'TechCrunch AI': 1,
  'The Verge AI': 2,
  'MIT Technology Review': 3,
  'Wired AI': 4,
  'Ars Technica': 5,
  'VentureBeat AI': 6,
  'AI News (Google)': 7,
  'OpenAI Blog': 8,
  'Hacker News': 9
};

/**
 * 获取来源优先级
 */
function getSourcePriority(source: string): number {
  return SOURCE_PRIORITY[source] || 99;
}

/**
 * 从抓取结果中提取所有文章
 */
export function extractArticles(results: FetchResult[]): Article[] {
  return results
    .filter(result => result.success)
    .flatMap(result => result.articles);
}

/**
 * 过滤最近N小时的文章
 */
export function filterRecentArticles(articles: Article[], hours: number): Article[] {
  const cutoff = dayjs().subtract(hours, 'hour');

  return articles.filter(article => {
    const pubDate = dayjs(article.pubDate);
    return pubDate.isAfter(cutoff);
  });
}

/**
 * 按发布时间倒序排序
 */
export function sortByDate(articles: Article[]): Article[] {
  return [...articles].sort((a, b) => {
    return dayjs(b.pubDate).valueOf() - dayjs(a.pubDate).valueOf();
  });
}

/**
 * 计算两个字符串的相似度（0-1）
 */
function calculateSimilarity(str1: string, str2: string): number {
  const s1 = str1.toLowerCase().replace(/[^\w\s]/g, '').trim();
  const s2 = str2.toLowerCase().replace(/[^\w\s]/g, '').trim();

  if (s1 === s2) return 1;

  // 简单的词重叠计算
  const words1 = new Set(s1.split(/\s+/));
  const words2 = new Set(s2.split(/\s+/));
  const intersection = new Set([...words1].filter(w => words2.has(w)));
  const union = new Set([...words1, ...words2]);

  return intersection.size / union.size;
}

/**
 * 去重（基于链接和标题相似度，优先保留权威来源）
 */
export function deduplicateArticles(articles: Article[]): Article[] {
  // 按发布时间倒序排列，确保最新的在前面
  const sorted = [...articles].sort((a, b) =>
    dayjs(b.pubDate).valueOf() - dayjs(a.pubDate).valueOf()
  );

  const result: Article[] = [];
  const seenLinks = new Set<string>();
  const seenTitles: string[] = [];

  for (const article of sorted) {
    // 1. 链接去重
    if (seenLinks.has(article.link)) {
      continue;
    }

    // 2. 标题相似度去重（阈值 0.7）
    const isDuplicate = seenTitles.some(existingTitle => {
      const similarity = calculateSimilarity(existingTitle, article.title);
      return similarity >= 0.7;
    });

    if (isDuplicate) {
      // 如果发现相似标题，检查是否应该替换为更权威的来源
      const existingIndex = result.findIndex(existing => {
        const similarity = calculateSimilarity(existing.title, article.title);
        return similarity >= 0.7;
      });

      if (existingIndex >= 0) {
        const existing = result[existingIndex];
        const existingPriority = getSourcePriority(existing.source);
        const currentPriority = getSourcePriority(article.source);

        // 如果当前文章来源更权威，替换
        if (currentPriority < existingPriority) {
          result[existingIndex] = article;
          seenTitles[existingIndex] = article.title;
          seenLinks.add(article.link);
        }
      }
      continue;
    }

    // 3. 添加新文章
    seenLinks.add(article.link);
    seenTitles.push(article.title);
    result.push(article);
  }

  return result;
}

/**
 * 完整的解析流程
 */
export function processArticles(
  results: FetchResult[],
  hours: number
): Article[] {
  // 1. 提取所有文章
  const allArticles = extractArticles(results);
  logger.info(`共获取 ${allArticles.length} 篇文章`);

  // 2. 过滤最近N小时
  const recentArticles = filterRecentArticles(allArticles, hours);
  logger.info(`过滤最近 ${hours} 小时: ${recentArticles.length} 篇`);

  // 3. 去重
  const uniqueArticles = deduplicateArticles(recentArticles);
  logger.info(`去重后: ${uniqueArticles.length} 篇`);

  // 4. 排序
  const sortedArticles = sortByDate(uniqueArticles);
  logger.info(`按时间倒序排列完成`);

  return sortedArticles;
}
