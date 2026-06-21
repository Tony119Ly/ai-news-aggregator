/**
 * RSS抓取模块 - 并发抓取多个RSS源
 */
import RSSParser from 'rss-parser';
import type { RSSSource, FetchResult, Article } from './types.js';
import { REQUEST_TIMEOUT } from './config.js';
import { withRetry } from './retry.js';
import { logger } from './logger.js';

const parser = new RSSParser({
  timeout: REQUEST_TIMEOUT,
  headers: {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  }
});

/**
 * 抓取单个RSS源
 */
async function fetchSingleSource(source: RSSSource): Promise<FetchResult> {
  try {
    logger.info(`正在抓取: ${source.name}...`);

    const feed = await withRetry(
      () => parser.parseURL(source.url),
      { maxRetries: 2, baseDelay: 2000 }
    );

    const articles: Article[] = feed.items.map(item => ({
      title: item.title || '无标题',
      link: item.link || item.guid || '',
      pubDate: item.pubDate ? new Date(item.pubDate) : new Date(),
      source: source.name,
      description: item.contentSnippet || item.content || item.summary || '',
      sourceUrl: source.url
    }));

    logger.success(`${source.name}: 获取 ${articles.length} 篇文章`);

    return {
      source: source.name,
      success: true,
      articles
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error(`${source.name}: 抓取失败 - ${errorMessage}`);

    return {
      source: source.name,
      success: false,
      articles: [],
      error: errorMessage
    };
  }
}

/**
 * 并发抓取所有RSS源
 */
export async function fetchAllSources(sources: RSSSource[]): Promise<FetchResult[]> {
  logger.info(`开始抓取 ${sources.length} 个RSS源...`);

  const results = await Promise.allSettled(
    sources.map(source => fetchSingleSource(source))
  );

  return results.map((result, index) => {
    if (result.status === 'fulfilled') {
      return result.value;
    }
    return {
      source: sources[index].name,
      success: false,
      articles: [],
      error: 'Promise rejected'
    };
  });
}
