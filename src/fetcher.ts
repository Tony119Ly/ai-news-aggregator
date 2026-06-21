/**
 * RSS抓取模块 - 并发抓取多个RSS源
 */
import RSSParser from 'rss-parser';
import type { RSSSource, FetchResult, Article } from './types.js';
import { REQUEST_TIMEOUT } from './config.js';

const parser = new RSSParser({
  timeout: REQUEST_TIMEOUT,
  headers: {
    'User-Agent': 'AI-News-Aggregator/1.0'
  }
});

/**
 * 抓取单个RSS源
 */
async function fetchSingleSource(source: RSSSource): Promise<FetchResult> {
  try {
    console.log(`📡 正在抓取: ${source.name}...`);

    const feed = await parser.parseURL(source.url);

    const articles: Article[] = feed.items.map(item => ({
      title: item.title || '无标题',
      link: item.link || item.guid || '',
      pubDate: item.pubDate ? new Date(item.pubDate) : new Date(),
      source: source.name,
      description: item.contentSnippet || item.content || item.summary || '',
      sourceUrl: source.url
    }));

    console.log(`✅ ${source.name}: 获取 ${articles.length} 篇文章`);

    return {
      source: source.name,
      success: true,
      articles
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`❌ ${source.name}: 抓取失败 - ${errorMessage}`);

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
  console.log(`\n🚀 开始抓取 ${sources.length} 个RSS源...\n`);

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
