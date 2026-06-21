/**
 * 定时任务模块 - 每天早上9点自动生成日报
 */
import cron from 'node-cron';
import { fetchAllSources } from './fetcher.js';
import { processArticles } from './parser.js';
import { generateDailyReport } from './generator.js';
import { RSS_SOURCES, DEFAULT_OUTPUT_DIR, DEFAULT_HOURS } from './config.js';
import fs from 'fs-extra';
import path from 'path';
import dayjs from 'dayjs';
import { logger } from './logger.js';

/**
 * 执行日报生成任务
 */
async function generateReport() {
  const startTime = new Date();
  console.log('\n' + '='.repeat(60));
  logger.info(`定时任务触发 - ${dayjs(startTime).format('YYYY-MM-DD HH:mm:ss')}`);
  console.log('='.repeat(60) + '\n');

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

    logger.success('定时任务完成！');
    logger.info(`文件路径: ${filepath}`);
    logger.info(`文章数量: ${articles.length} 篇`);
    logger.info(`信息来源: ${new Set(articles.map(a => a.source)).size} 个`);

  } catch (error) {
    logger.error('定时任务执行出错:', error);
  }
}

/**
 * 启动定时任务
 */
export function startScheduler() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║           ⏰ AI新闻聚合器 - 定时任务模式               ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log('');
  logger.info('定时任务已启动：每天早上 9:00 自动生成日报');
  logger.info('按 Ctrl+C 停止程序');
  console.log('');

  // 设置定时任务：每天早上9点执行
  // cron表达式：秒 分 时 日 月 星期
  cron.schedule('0 0 9 * * *', async () => {
    await generateReport();
  }, {
    timezone: 'Asia/Shanghai'  // 使用中国时区
  });

  // 立即执行一次（可选）
  logger.info('立即执行一次日报生成...\n');
  generateReport();
}
