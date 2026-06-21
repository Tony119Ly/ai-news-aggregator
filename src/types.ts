/**
 * 类型定义 - AI新闻聚合器
 */

/** RSS源配置 */
export interface RSSSource {
  name: string;
  url: string;
  parser?: 'rss' | 'hn';
}

/** 文章数据结构 */
export interface Article {
  title: string;
  link: string;
  pubDate: Date;
  source: string;
  description: string;
  sourceUrl: string;
}

/** 抓取结果 */
export interface FetchResult {
  source: string;
  success: boolean;
  articles: Article[];
  error?: string;
}

/** 生成选项 */
export interface GenerateOptions {
  outputDir: string;
  hours?: number;
}
