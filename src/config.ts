/**
 * RSS源配置
 */
import type { RSSSource } from './types.js';

export const RSS_SOURCES: RSSSource[] = [
  // 一级来源：权威科技媒体
  {
    name: 'TechCrunch AI',
    url: 'https://techcrunch.com/category/artificial-intelligence/feed/',
    parser: 'rss'
  },
  {
    name: 'The Verge AI',
    url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml',
    parser: 'rss'
  },
  {
    name: 'MIT Technology Review',
    url: 'https://www.technologyreview.com/feed/',
    parser: 'rss'
  },
  {
    name: 'Wired AI',
    url: 'https://www.wired.com/feed/tag/ai/latest/rss',
    parser: 'rss'
  },
  {
    name: 'Ars Technica',
    url: 'https://feeds.arstechnica.com/arstechnica/technology-lab',
    parser: 'rss'
  },
  {
    name: 'VentureBeat AI',
    url: 'https://venturebeat.com/category/ai/feed/',
    parser: 'rss'
  },
  // 二级来源：行业媒体
  {
    name: 'AI News (Google)',
    url: 'https://blog.google/technology/ai/rss/',
    parser: 'rss'
  },
  {
    name: 'OpenAI Blog',
    url: 'https://openai.com/blog/rss/',
    parser: 'rss'
  },
  // 三级来源：社区讨论
  {
    name: 'Hacker News',
    url: 'https://hnrss.org/newest?q=AI&count=30',
    parser: 'hn'
  }
];

/** 默认输出目录 */
export const DEFAULT_OUTPUT_DIR = './output';

/** 默认时间范围（小时） */
export const DEFAULT_HOURS = 24;

/** 请求超时时间（毫秒） */
export const REQUEST_TIMEOUT = 15000;

/** 描述截取长度 */
export const DESCRIPTION_MAX_LENGTH = 100;
