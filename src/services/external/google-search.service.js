import pb from '../../lib/pocketbase';
import { withRetry, ApiError } from '../api/base';

class GoogleSearchService {
  constructor() {
    this.config = null;
  }

  async initialize() {
    if (this.config) return;

    try {
      const response = await pb.collection('api_configs').getFirstListItem(`type = "search" && is_active = true`);

      this.config = {
        apiKey: response.api_key,
        searchEngineId: response.config?.searchEngineId || response.config?.cx,
      };
    } catch (error) {
      console.error('Failed to load search API config:', error);
      throw new ApiError('搜尋服務設定載入失敗', 500, error);
    }
  }

  /**
   * 搜尋品牌資訊
   */
  async searchBrand(query) {
    await this.initialize();

    return withRetry(async () => {
      const params = new URLSearchParams({
        key: this.config.apiKey,
        cx: this.config.searchEngineId,
        q: query,
        num: 10,
      });

      const response = await fetch(`https://www.googleapis.com/customsearch/v1?${params}`);

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new ApiError(error.error?.message || '搜尋失敗', response.status);
      }

      const data = await response.json();
      return this.parseBrandInfo(data, query);
    });
  }

  /**
   * 搜尋公司網站
   */
  async searchCompanyWebsite(companyName) {
    await this.initialize();

    return withRetry(async () => {
      const params = new URLSearchParams({
        key: this.config.apiKey,
        cx: this.config.searchEngineId,
        q: `${companyName} 官方網站`,
        num: 5,
      });

      const response = await fetch(`https://www.googleapis.com/customsearch/v1?${params}`);

      if (!response.ok) {
        throw new ApiError('搜尋失敗', response.status);
      }

      const data = await response.json();
      const items = data.items || [];

      // 找到最可能的官方網站
      const officialSite = items.find(
        (item) =>
          item.link.includes(companyName.toLowerCase().replace(/\s+/g, '')) ||
          item.title.toLowerCase().includes('官方') ||
          item.title.toLowerCase().includes('official')
      );

      return officialSite?.link || items[0]?.link || null;
    });
  }

  /**
   * 解析品牌資訊
   */
  parseBrandInfo(searchData, query) {
    const items = searchData.items || [];

    if (items.length === 0) {
      return {
        found: false,
        query,
      };
    }

    // 提取品牌相關資訊
    return {
      found: true,
      query,
      name: this.extractBrandName(items, query),
      description: this.extractDescription(items),
      website: this.extractWebsite(items),
      socialLinks: this.extractSocialLinks(items),
      keywords: this.extractKeywords(items),
      logo: this.extractLogo(items),
      industry: this.guessIndustry(items),
    };
  }

  extractBrandName(items, query) {
    // 從搜尋結果提取品牌名稱
    const firstItem = items[0];

    if (firstItem?.pagemap?.organization?.[0]?.name) {
      return firstItem.pagemap.organization[0].name;
    }

    if (firstItem?.pagemap?.website?.[0]?.name) {
      return firstItem.pagemap.website[0].name;
    }

    // 從標題提取
    const title = firstItem?.title || '';
    const brandName = title.split(/[-–—|:：]/)[0].trim();

    return brandName || query;
  }

  extractDescription(items) {
    const firstItem = items[0];

    // 優先使用結構化描述
    if (firstItem?.pagemap?.metatags?.[0]?.['og:description']) {
      return firstItem.pagemap.metatags[0]['og:description'];
    }

    if (firstItem?.pagemap?.organization?.[0]?.description) {
      return firstItem.pagemap.organization[0].description;
    }

    return firstItem?.snippet || '';
  }

  extractWebsite(items) {
    const firstItem = items[0];

    // 排除社群媒體網站，找到官方網站
    const nonSocialItem = items.find(
      (item) =>
        !item.link.includes('facebook.com') &&
        !item.link.includes('instagram.com') &&
        !item.link.includes('twitter.com') &&
        !item.link.includes('linkedin.com') &&
        !item.link.includes('youtube.com')
    );

    return nonSocialItem?.link || firstItem?.link || '';
  }

  extractSocialLinks(items) {
    const social = {};

    items.forEach((item) => {
      const url = item.link;
      if (url.includes('facebook.com')) social.facebook = url;
      if (url.includes('instagram.com')) social.instagram = url;
      if (url.includes('twitter.com') || url.includes('x.com')) social.twitter = url;
      if (url.includes('linkedin.com')) social.linkedin = url;
      if (url.includes('youtube.com')) social.youtube = url;
      if (url.includes('line.me')) social.line = url;
    });

    return social;
  }

  extractKeywords(items) {
    // 從搜尋結果中提取關鍵字
    const text = items
      .slice(0, 5)
      .map((i) => `${i.title} ${i.snippet}`)
      .join(' ');

    // 移除常見詞和標點
    const words = text
      .replace(/[^\u4e00-\u9fa5a-zA-Z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 1 && w.length < 20);

    // 計算詞頻
    const wordCount = {};
    words.forEach((w) => {
      const lower = w.toLowerCase();
      wordCount[lower] = (wordCount[lower] || 0) + 1;
    });

    // 取出最常見的詞
    return Object.entries(wordCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([word]) => word);
  }

  extractLogo(items) {
    const firstItem = items[0];

    // 嘗試從 pagemap 取得 logo
    if (firstItem?.pagemap?.cse_image?.[0]?.src) {
      return firstItem.pagemap.cse_image[0].src;
    }

    if (firstItem?.pagemap?.organization?.[0]?.logo) {
      return firstItem.pagemap.organization[0].logo;
    }

    return null;
  }

  guessIndustry(items) {
    const text = items
      .slice(0, 3)
      .map((i) => `${i.title} ${i.snippet}`)
      .join(' ')
      .toLowerCase();

    // 簡單的產業判斷
    const industryKeywords = {
      科技業: ['科技', 'tech', '軟體', 'software', 'app', '數位', 'digital'],
      餐飲業: ['餐廳', '美食', '料理', 'food', 'restaurant', '咖啡', '飲料'],
      零售業: ['購物', '商店', '零售', 'shop', 'store', '電商', '購買'],
      服務業: ['服務', 'service', '顧問', '諮詢', '解決方案'],
      教育培訓: ['教育', '學習', '課程', 'education', 'learning', '培訓'],
      醫療保健: ['醫療', '健康', '診所', 'health', 'medical', '保健'],
      金融業: ['金融', '銀行', '投資', 'finance', 'bank', '保險'],
      旅遊業: ['旅遊', '旅行', 'travel', '飯店', 'hotel', '觀光'],
      美容保養: ['美容', '保養', '美妝', 'beauty', '護膚', 'spa'],
    };

    for (const [industry, keywords] of Object.entries(industryKeywords)) {
      if (keywords.some((kw) => text.includes(kw))) {
        return industry;
      }
    }

    return null;
  }
}

export const googleSearchService = new GoogleSearchService();
export default googleSearchService;
