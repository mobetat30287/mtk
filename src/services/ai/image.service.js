import { BaseAIService } from './base';

class ImageAIService extends BaseAIService {
  constructor() {
    super('image_ai');
  }

  /**
   * 生成廣告圖片
   */
  async generateImage({ prompt, format, style = 'photorealistic', brand, language = 'zh-TW' }) {
    // 檢查額度
    const quota = await this.checkQuota('image');
    if (!quota.allowed) {
      throw new Error(quota.reason);
    }

    await this.initialize();

    const dimensions = format?.dimensions || { width: 1200, height: 628 };

    // 建構增強的 prompt
    const enhancedPrompt = this.buildImagePrompt({
      prompt,
      style,
      brand,
      language,
    });

    // 調用圖片 AI API (支援 OpenAI DALL-E 格式或其他相容 API)
    const response = await this.request({
      model: this.config.model || 'dall-e-3',
      prompt: enhancedPrompt,
      size: this.getSizeString(dimensions.width, dimensions.height),
      quality: 'hd',
      n: 1,
    });

    // 處理圖片 URL 或 base64
    const imageData = response.data?.[0];
    const result = {
      url: imageData?.url,
      b64_json: imageData?.b64_json,
      prompt: enhancedPrompt,
      revisedPrompt: imageData?.revised_prompt,
      dimensions,
    };

    // 記錄使用
    await this.recordUsage('image', 2, { prompt: prompt.substring(0, 100), style }, 'Image generated');
    await this.deductCredits(2);

    return result;
  }

  /**
   * 根據文案生成配圖
   */
  async generateFromCopy({ adCopy, brand, format, style = 'photorealistic', language = 'zh-TW' }) {
    const prompt = this.buildPromptFromCopy(adCopy, brand, language);
    return this.generateImage({ prompt, format, style, brand, language });
  }

  buildImagePrompt({ prompt, style, brand, language }) {
    const stylePrompts = {
      photorealistic: 'photorealistic, high quality, professional photography, sharp focus',
      illustration: 'digital illustration, clean lines, modern flat design, vector style',
      '3d': '3D render, realistic lighting, professional product visualization',
      minimalist: 'minimalist design, clean, simple, white space, modern',
      bold: 'bold colors, eye-catching, high contrast, vibrant',
      elegant: 'elegant, sophisticated, luxury feel, premium quality',
    };

    let fullPrompt = prompt;

    // 添加風格描述
    if (stylePrompts[style]) {
      fullPrompt += `, ${stylePrompts[style]}`;
    }

    // 添加品牌色彩
    if (brand?.colors?.length) {
      fullPrompt += `, color palette: ${brand.colors.join(', ')}`;
    }

    // 添加品牌調性
    if (brand?.brand_voice) {
      fullPrompt += `, ${brand.brand_voice} aesthetic`;
    }

    // 確保廣告適用性
    fullPrompt += ', suitable for digital advertising, no text overlay needed';

    return fullPrompt;
  }

  buildPromptFromCopy(adCopy, brand, language) {
    const headline = adCopy?.headline || adCopy?.versions?.[0]?.headline || '';
    const body = adCopy?.body || adCopy?.versions?.[0]?.body || '';

    const prompts = {
      'zh-TW': `根據以下廣告文案創建配圖：
標題：${headline}
內容：${body}
品牌：${brand?.company_name || ''}
產業：${brand?.industry || ''}

創建一張專業的廣告配圖，視覺效果要能夠傳達文案的核心訊息`,
      en: `Create an image based on the following ad copy:
Headline: ${headline}
Content: ${body}
Brand: ${brand?.company_name || ''}
Industry: ${brand?.industry || ''}

Create a professional ad image that visually conveys the core message of the copy`,
    };

    return prompts[language] || prompts['zh-TW'];
  }

  getSizeString(width, height) {
    // DALL-E 支援的尺寸
    const supportedSizes = ['1024x1024', '1792x1024', '1024x1792'];

    // 根據寬高比選擇最接近的尺寸
    const ratio = width / height;

    if (ratio > 1.5) {
      return '1792x1024'; // 橫向
    } else if (ratio < 0.7) {
      return '1024x1792'; // 直向
    } else {
      return '1024x1024'; // 方形
    }
  }

  /**
   * 圖片變體生成
   */
  async generateVariation({ imageUrl, format }) {
    const quota = await this.checkQuota('image');
    if (!quota.allowed) {
      throw new Error(quota.reason);
    }

    await this.initialize();

    // 如果 API 支援變體生成
    const response = await this.request({
      model: this.config.model || 'dall-e-2',
      image: imageUrl,
      n: 1,
      size: this.getSizeString(format?.dimensions?.width || 1024, format?.dimensions?.height || 1024),
    });

    await this.recordUsage('image', 2, { action: 'variation' }, 'Variation generated');
    await this.deductCredits(2);

    return {
      url: response.data?.[0]?.url,
      b64_json: response.data?.[0]?.b64_json,
    };
  }
}

export const imageAIService = new ImageAIService();
export default imageAIService;
