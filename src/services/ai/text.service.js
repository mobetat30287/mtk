import { BaseAIService } from './base';

class TextAIService extends BaseAIService {
  constructor() {
    super('text_ai');
  }

  /**
   * 生成廣告文案
   */
  async generateAdCopy({ brand, platform, format, objective, audience, customPrompt = '', language = 'zh-TW' }) {
    // 檢查額度
    const quota = await this.checkQuota('text');
    if (!quota.allowed) {
      throw new Error(quota.reason);
    }

    await this.initialize();

    // 建構 prompt
    const systemPrompt = this.buildSystemPrompt(language);
    const userPrompt = this.buildUserPrompt({
      brand,
      platform,
      format,
      objective,
      audience,
      customPrompt,
      language,
    });

    // 調用 AI API (OpenAI 相容格式)
    const response = await this.request({
      model: this.config.model || 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    // 解析回應
    const content = response.choices?.[0]?.message?.content || '';

    // 記錄使用
    await this.recordUsage('text', 1, { brand: brand?.company_name, platform: platform?.name }, content.substring(0, 200));

    // 扣除點數 (如果是點數制)
    await this.deductCredits(1);

    return this.parseAdCopyResponse(content, format);
  }

  /**
   * 對話式修改文案
   */
  async refineCopy({ messages, currentCopy, userMessage }) {
    // 檢查額度
    const quota = await this.checkQuota('text');
    if (!quota.allowed) {
      throw new Error(quota.reason);
    }

    await this.initialize();

    // 建構對話歷史
    const chatMessages = [
      {
        role: 'system',
        content: `你是專業的廣告文案師，幫助用戶修改和優化廣告文案。
目前的文案內容：
${JSON.stringify(currentCopy, null, 2)}

請根據用戶的要求修改文案，並以 JSON 格式回覆修改後的完整文案。`,
      },
      ...messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      {
        role: 'user',
        content: userMessage,
      },
    ];

    // 調用 AI
    const response = await this.request({
      model: this.config.model || 'gpt-4',
      messages: chatMessages,
      temperature: 0.7,
      max_tokens: 2000,
    });

    const content = response.choices?.[0]?.message?.content || '';

    // 記錄使用
    await this.recordUsage('text', 1, { action: 'refine' }, content.substring(0, 200));
    await this.deductCredits(1);

    return {
      message: content,
      parsed: this.tryParseJSON(content),
    };
  }

  buildSystemPrompt(language) {
    const prompts = {
      'zh-TW': `你是專業的數位廣告文案師，擅長為各種廣告平台撰寫高轉換率的廣告文案。
請根據品牌資訊、目標受眾和廣告目標，生成符合平台規格的廣告文案。

輸出格式必須是有效的 JSON，包含以下欄位：
{
  "versions": [
    {
      "headline": "標題文字",
      "body": "內文文字",
      "cta": "行動呼籲按鈕文字",
      "hashtags": ["標籤1", "標籤2"]
    }
  ]
}

請生成 3 個不同風格的版本供選擇。`,
      en: `You are a professional digital advertising copywriter, skilled at writing high-converting ad copy for various platforms.
Generate ad copy that matches the platform specifications based on brand info, target audience, and ad objectives.

Output must be valid JSON with the following structure:
{
  "versions": [
    {
      "headline": "Headline text",
      "body": "Body text",
      "cta": "Call to action button text",
      "hashtags": ["tag1", "tag2"]
    }
  ]
}

Please generate 3 different style versions.`,
    };
    return prompts[language] || prompts['zh-TW'];
  }

  buildUserPrompt({ brand, platform, format, objective, audience, customPrompt, language }) {
    const objectiveNames = {
      awareness: language === 'zh-TW' ? '品牌曝光' : 'Brand Awareness',
      traffic: language === 'zh-TW' ? '網站流量' : 'Website Traffic',
      conversion: language === 'zh-TW' ? '轉換銷售' : 'Conversions',
      engagement: language === 'zh-TW' ? '互動參與' : 'Engagement',
    };

    const textLimits = format?.text_limits || { headline: 40, body: 125 };

    return `
品牌資訊：
- 名稱：${brand?.company_name || '未指定'}
- 產業：${brand?.industry || '未指定'}
- 品牌調性：${brand?.brand_voice || '專業、友善'}
- 描述：${brand?.description || ''}
- 關鍵字：${brand?.keywords?.join(', ') || ''}

廣告平台：${platform?.name || '未指定'}
廣告格式：${format?.name || '未指定'}

文字限制：
- 標題：最多 ${textLimits.headline} 字元
- 內文：最多 ${textLimits.body} 字元

廣告目標：${objectiveNames[objective] || objective}

目標受眾：
- 年齡：${audience?.age_range?.min || 18} - ${audience?.age_range?.max || 65} 歲
- 性別：${audience?.gender === 'all' ? '不限' : audience?.gender === 'male' ? '男性' : '女性'}
- 興趣：${audience?.interests?.join(', ') || '未指定'}
- 痛點：${audience?.pain_points?.join(', ') || '未指定'}

${customPrompt ? `額外需求：${customPrompt}` : ''}

請生成符合以上條件的廣告文案。
`;
  }

  parseAdCopyResponse(content, format) {
    const parsed = this.tryParseJSON(content);
    if (parsed) {
      return parsed;
    }

    // 如果無法解析 JSON，嘗試從文字中提取
    return {
      versions: [
        {
          headline: '',
          body: content,
          cta: '',
          hashtags: [],
        },
      ],
      raw: content,
    };
  }

  tryParseJSON(content) {
    try {
      // 嘗試直接解析
      return JSON.parse(content);
    } catch {
      // 嘗試提取 JSON 區塊
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (jsonMatch) {
        try {
          return JSON.parse(jsonMatch[1]);
        } catch {
          // 忽略
        }
      }

      // 嘗試找到 { 開始的 JSON
      const jsonStart = content.indexOf('{');
      const jsonEnd = content.lastIndexOf('}');
      if (jsonStart !== -1 && jsonEnd !== -1) {
        try {
          return JSON.parse(content.substring(jsonStart, jsonEnd + 1));
        } catch {
          // 忽略
        }
      }

      return null;
    }
  }
}

export const textAIService = new TextAIService();
export default textAIService;
