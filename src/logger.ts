/**
 * 日志模块 - 提供结构化日志输出
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3
}

class Logger {
  private level: LogLevel;

  constructor(level: LogLevel = LogLevel.INFO) {
    this.level = level;
  }

  /**
   * 格式化时间戳
   */
  private getTimestamp(): string {
    return new Date().toISOString().replace('T', ' ').slice(0, 19);
  }

  /**
   * 调试日志
   */
  debug(message: string, ...args: unknown[]): void {
    if (this.level <= LogLevel.DEBUG) {
      console.log(`[${this.getTimestamp()}] 🔍 ${message}`, ...args);
    }
  }

  /**
   * 信息日志
   */
  info(message: string, ...args: unknown[]): void {
    if (this.level <= LogLevel.INFO) {
      console.log(`[${this.getTimestamp()}] ℹ️  ${message}`, ...args);
    }
  }

  /**
   * 成功日志
   */
  success(message: string, ...args: unknown[]): void {
    if (this.level <= LogLevel.INFO) {
      console.log(`[${this.getTimestamp()}] ✅ ${message}`, ...args);
    }
  }

  /**
   * 警告日志
   */
  warn(message: string, ...args: unknown[]): void {
    if (this.level <= LogLevel.WARN) {
      console.warn(`[${this.getTimestamp()}] ⚠️  ${message}`, ...args);
    }
  }

  /**
   * 错误日志
   */
  error(message: string, ...args: unknown[]): void {
    if (this.level <= LogLevel.ERROR) {
      console.error(`[${this.getTimestamp()}] ❌ ${message}`, ...args);
    }
  }

  /**
   * 进度日志
   */
  progress(current: number, total: number, message: string): void {
    const percentage = Math.round((current / total) * 100);
    const progressBar = '█'.repeat(Math.floor(percentage / 5)) + '░'.repeat(20 - Math.floor(percentage / 5));
    console.log(`[${this.getTimestamp()}] 📊 ${progressBar} ${percentage}% ${message}`);
  }
}

// 导出默认实例
export const logger = new Logger(LogLevel.INFO);

// 导出创建自定义实例的函数
export function createLogger(level: LogLevel): Logger {
  return new Logger(level);
}
