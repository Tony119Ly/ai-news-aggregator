/**
 * AI新闻聚合CLI工具 - 主入口
 */
import fs from 'fs-extra';
import path from 'path';
import dayjs from 'dayjs';
import { fetchAllSources } from './fetcher.js';
import { processArticles } from './parser.js';
import { generateDailyReport } from './generator.js';
import { startScheduler } from './scheduler.js';
import { RSS_SOURCES, DEFAULT_OUTPUT_DIR, DEFAULT_HOURS } from './config.js';
import { logger } from './logger.js';

/**
 * 一次性生成日报
 */
async function generateOnce() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║           🤖 AI新闻聚合器 - 每日快报生成器             ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log('');

  try {
    // 1. 抓取所有RSS源
    const fetchResults = await fetchAllSources(RSS_SOURCES);

    // 2. 处理文章（过滤、去重、排序）
    const articles = processArticles(fetchResults, DEFAULT_HOURS);

    // 3. 检查是否有文章
    if (articles.length === 0) {
      logger.warn('最近24小时内没有找到文章，日报将不会生成。');
      return;
    }

    // 4. 生成Markdown日报
    logger.info('正在生成Markdown日报...');
    const markdown = generateDailyReport(articles);

    // 5. 确保输出目录存在
    const outputDir = path.resolve(DEFAULT_OUTPUT_DIR);
    await fs.ensureDir(outputDir);

    // 6. 生成文件名
    const dateStr = dayjs().format('YYYY-MM-DD');
    const filename = `ai-news-${dateStr}.md`;
    const filepath = path.join(outputDir, filename);

    // 7. 写入文件
    await fs.writeFile(filepath, markdown, 'utf-8');

    logger.success('日报生成成功！');
    console.log('');
    logger.info(`文件路径: ${filepath}`);
    logger.info(`文章数量: ${articles.length} 篇`);
    logger.info(`信息来源: ${new Set(articles.map(a => a.source)).size} 个`);
    console.log('');

    // 8. 显示抓取统计
    logger.info('抓取统计:');
    fetchResults.forEach(result => {
      const status = result.success ? '✅' : '❌';
      const count = result.success ? result.articles.length : 0;
      console.log(`   ${status} ${result.source}: ${count} 篇${result.error ? ` (${result.error})` : ''}`);
    });

  } catch (error) {
    logger.error('程序执行出错:', error);
    process.exit(1);
  }
}

/**
 * 主函数 - 解析命令行参数
 */
function main() {
  const args = process.argv.slice(2);

  // 检查是否有 --schedule 或 -s 参数
  if (args.includes('--schedule') || args.includes('-s')) {
    startScheduler();
  } else {
    generateOnce();
  }
}

// 运行主函数
main();
