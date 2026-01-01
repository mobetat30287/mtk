import { withRetry, ApiError } from '../api/base';
import pb from '../../lib/pocketbase';

/**
 * AI 服務基礎類別
 */
export class BaseAIService {
  constructor(type) {
    this.type = type; // 'text_ai', 'image_ai', 'video_ai'
    this.config = null;
  }

  /**
   * 初始化 - 從後端取得 API 設定
   */
  async initialize() {
    if (this.config) return;

    try {
      const response = await pb.collection('api_configs').getFirstListItem(
        `type = "${this.type}" && is_active = true`
      );

      this.config = {
        endpoint: response.endpoint,
        apiKey: response.api_key,
        model: response.model,
        ...response.config,
      };
    } catch (error) {
      console.error(`Failed to load ${this.type} API config:`, error);
      throw new ApiError(`AI 服務設定載入失敗`, 500, error);
    }
  }

  /**
   * 重置設定 (強制重新載入)
   */
  resetConfig() {
    this.config = null;
  }

  /**
   * 通用請求方法 (OpenAI 相容格式)
   */
  async request(payload) {
    await this.initialize();

    return withRetry(async () => {
      const response = await fetch(this.config.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new ApiError(error.message || error.error?.message || 'AI 服務請求失敗', response.status);
      }

      return response.json();
    });
  }

  /**
   * 記錄使用量
   */
  async recordUsage(type, creditsUsed, requestData = {}, responseSummary = '') {
    const user = pb.authStore.model;
    if (!user) return;

    try {
      await pb.collection('usage_records').create({
        user: user.id,
        type,
        credits_used: creditsUsed,
        request_data: requestData,
        response_summary: responseSummary.substring(0, 500),
      });
    } catch (error) {
      console.error('Failed to record usage:', error);
    }
  }

  /**
   * 檢查使用額度
   */
  async checkQuota(type) {
    const user = pb.authStore.model;
    if (!user) return { allowed: false, reason: '請先登入' };

    try {
      // 取得用戶訂閱
      const subscription = await pb.collection('user_subscriptions').getFirstListItem(
        `user = "${user.id}" && status = "active"`,
        { expand: 'plan' }
      );

      if (!subscription) {
        return { allowed: false, reason: '請先訂閱方案' };
      }

      const plan = subscription.expand?.plan;
      if (!plan) {
        return { allowed: false, reason: '方案資訊不完整' };
      }

      // 檢查點數制
      if (plan.type === 'credits') {
        if (subscription.remaining_credits <= 0) {
          return { allowed: false, reason: '點數已用完' };
        }
        return { allowed: true, remainingCredits: subscription.remaining_credits };
      }

      // 檢查月費/年費制的限額
      const limitField = `ai_${type}_limit`;
      const limit = plan[limitField];

      if (limit === -1) {
        return { allowed: true, unlimited: true };
      }

      // 計算本月使用量
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

      const usageCount = await pb.collection('usage_records').getList(1, 1, {
        filter: `user = "${user.id}" && type = "${type}" && created >= "${startOfMonth}"`,
      });

      if (usageCount.totalItems >= limit) {
        return { allowed: false, reason: `本月 ${type} 額度已用完 (${usageCount.totalItems}/${limit})` };
      }

      return {
        allowed: true,
        used: usageCount.totalItems,
        limit,
        remaining: limit - usageCount.totalItems,
      };
    } catch (error) {
      console.error('Failed to check quota:', error);
      // 如果檢查失敗，預設允許（避免阻擋正常使用）
      return { allowed: true, warning: '無法確認額度狀態' };
    }
  }

  /**
   * 扣除點數
   */
  async deductCredits(amount) {
    const user = pb.authStore.model;
    if (!user) return;

    try {
      const subscription = await pb.collection('user_subscriptions').getFirstListItem(
        `user = "${user.id}" && status = "active"`
      );

      if (subscription && subscription.remaining_credits > 0) {
        await pb.collection('user_subscriptions').update(subscription.id, {
          remaining_credits: Math.max(0, subscription.remaining_credits - amount),
        });
      }
    } catch (error) {
      console.error('Failed to deduct credits:', error);
    }
  }
}

export default BaseAIService;
