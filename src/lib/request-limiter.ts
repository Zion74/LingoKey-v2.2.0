interface RequestLimiter {
  canMakeRequest: () => boolean;
  recordRequest: () => void;
  getTimeUntilNextRequest: () => number;
}

class SimpleRequestLimiter implements RequestLimiter {
  private lastRequestTime: number = 0;
  private readonly minInterval: number;

  constructor(minIntervalMs: number = 2000) {
    this.minInterval = minIntervalMs;
  }

  canMakeRequest(): boolean {
    const now = Date.now();
    return now - this.lastRequestTime >= this.minInterval;
  }

  recordRequest(): void {
    this.lastRequestTime = Date.now();
  }

  getTimeUntilNextRequest(): number {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    return Math.max(0, this.minInterval - timeSinceLastRequest);
  }
}

// 为不同的AI功能创建独立的请求限制器
export const rephraserLimiter = new SimpleRequestLimiter(2000); // 2秒间隔
export const explainerLimiter = new SimpleRequestLimiter(2000); // 2秒间隔
export const teacherLimiter = new SimpleRequestLimiter(3000); // 3秒间隔
export const checkerLimiter = new SimpleRequestLimiter(2000); // 2秒间隔

// 错误处理工具函数
export interface AIError {
  message: string;
  type: 'network' | 'api' | 'rate_limit' | 'validation' | 'unknown';
  details?: any;
}

export function createAIError(error: any, language: 'zh' | 'en' = 'en'): AIError {
  if (error.name === 'AbortError') {
    return {
      message: language === 'zh' ? '请求已取消' : 'Request was cancelled',
      type: 'network'
    };
  }

  if (error.message?.includes('HTTP error! status: 429')) {
    return {
      message: language === 'zh' ? '请求过于频繁，请稍后重试' : 'Too many requests, please try again later',
      type: 'rate_limit'
    };
  }

  if (error.message?.includes('HTTP error! status: 4')) {
    return {
      message: language === 'zh' ? '请求参数错误，请检查输入内容' : 'Invalid request parameters, please check your input',
      type: 'validation'
    };
  }

  if (error.message?.includes('HTTP error! status: 5')) {
    return {
      message: language === 'zh' ? '服务器错误，请稍后重试' : 'Server error, please try again later',
      type: 'api'
    };
  }

  if (error.message?.includes('Failed to fetch') || error.message?.includes('NetworkError')) {
    return {
      message: language === 'zh' ? '网络连接失败，请检查网络连接' : 'Network connection failed, please check your connection',
      type: 'network'
    };
  }

  return {
    message: language === 'zh' ? '处理请求时出现未知错误，请稍后重试' : 'An unknown error occurred, please try again later',
    type: 'unknown',
    details: error.message
  };
}

// 通用的API调用函数，包含错误处理和请求限制
export async function makeAIRequest(
  url: string,
  data: any,
  limiter: RequestLimiter,
  language: 'zh' | 'en' = 'en',
  abortSignal?: AbortSignal
): Promise<any> {
  // 检查请求限制
  if (!limiter.canMakeRequest()) {
    const waitTime = Math.ceil(limiter.getTimeUntilNextRequest() / 1000);
    throw new Error(
      language === 'zh' 
        ? `请求过于频繁，请等待 ${waitTime} 秒后重试`
        : `Too many requests, please wait ${waitTime} seconds before trying again`
    );
  }

  // 记录请求时间
  limiter.recordRequest();

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
      signal: abortSignal,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error || 'API request failed');
    }

    return result.data;
  } catch (error) {
    const aiError = createAIError(error, language);
    throw new Error(aiError.message);
  }
}