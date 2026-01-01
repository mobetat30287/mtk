import PocketBase from 'pocketbase';

const pb = new PocketBase('https://ddcddk112.zeabur.app');

// 超級管理員登入
await pb.admins.authWithPassword('mobetat30287@gmail.com', 'asd12345678');
console.log('已登入超級管理員');

// 刪除舊的 Collections
const oldCollections = ['bookings', 'timeslots', 'services', 'therapists'];
for (const name of oldCollections) {
  try {
    const col = await pb.collections.getOne(name);
    await pb.collections.delete(col.id);
    console.log(`✓ 已刪除舊 Collection: ${name}`);
  } catch (e) {
    // 不存在就跳過
  }
}

// 定義新的 Collections
const collections = [
  // 訂閱方案
  {
    name: 'subscription_plans',
    type: 'base',
    schema: [
      { name: 'name', type: 'json', required: true },
      { name: 'description', type: 'json' },
      { name: 'type', type: 'select', options: { values: ['monthly', 'yearly', 'credits'] } },
      { name: 'price', type: 'number', required: true },
      { name: 'credits_amount', type: 'number' },
      { name: 'features', type: 'json' },
      { name: 'ai_text_limit', type: 'number' },
      { name: 'ai_image_limit', type: 'number' },
      { name: 'ai_video_limit', type: 'number' },
      { name: 'is_active', type: 'bool' },
      { name: 'sort_order', type: 'number' },
    ],
    listRule: '',
    viewRule: '',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id != ""',
    deleteRule: '@request.auth.id != ""',
  },
  // 產業分類
  {
    name: 'industries',
    type: 'base',
    schema: [
      { name: 'name', type: 'json', required: true },
      { name: 'icon', type: 'text' },
      { name: 'sort_order', type: 'number' },
      { name: 'is_active', type: 'bool' },
    ],
    listRule: '',
    viewRule: '',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id != ""',
    deleteRule: '@request.auth.id != ""',
  },
  // 廣告平台
  {
    name: 'ad_platforms',
    type: 'base',
    schema: [
      { name: 'name', type: 'text', required: true },
      { name: 'code', type: 'text', required: true },
      { name: 'icon', type: 'text' },
      { name: 'is_active', type: 'bool' },
    ],
    listRule: '',
    viewRule: '',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id != ""',
    deleteRule: '@request.auth.id != ""',
  },
  // API 設定
  {
    name: 'api_configs',
    type: 'base',
    schema: [
      { name: 'name', type: 'text', required: true },
      { name: 'type', type: 'select', options: { values: ['text_ai', 'image_ai', 'video_ai', 'search'] } },
      { name: 'endpoint', type: 'text' },
      { name: 'api_key', type: 'text' },
      { name: 'model', type: 'text' },
      { name: 'config', type: 'json' },
      { name: 'is_active', type: 'bool' },
    ],
    listRule: '@request.auth.id != ""',
    viewRule: '@request.auth.id != ""',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id != ""',
    deleteRule: '@request.auth.id != ""',
  },
  // 系統設定
  {
    name: 'system_settings',
    type: 'base',
    schema: [
      { name: 'key', type: 'text', required: true },
      { name: 'value', type: 'json' },
      { name: 'description', type: 'text' },
    ],
    listRule: '@request.auth.id != ""',
    viewRule: '@request.auth.id != ""',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id != ""',
    deleteRule: '@request.auth.id != ""',
  },
];

console.log('\n開始建立基礎 Collections...');

for (const collection of collections) {
  try {
    try {
      await pb.collections.getOne(collection.name);
      console.log(`⚠ Collection "${collection.name}" 已存在，跳過`);
      continue;
    } catch (e) {
      // 不存在，繼續建立
    }

    await pb.collections.create(collection);
    console.log(`✓ 已建立 Collection: ${collection.name}`);
  } catch (error) {
    console.error(`✗ 建立 Collection 失敗: ${collection.name}`, error.message);
  }
}

// 取得 IDs
let industriesId = '';
let adPlatformsId = '';
let subscriptionPlansId = '';

try {
  industriesId = (await pb.collections.getOne('industries')).id;
  adPlatformsId = (await pb.collections.getOne('ad_platforms')).id;
  subscriptionPlansId = (await pb.collections.getOne('subscription_plans')).id;
} catch (e) {}

// 需要關聯的 Collections
const relatedCollections = [
  // 用戶訂閱
  {
    name: 'user_subscriptions',
    type: 'base',
    schema: [
      { name: 'user', type: 'relation', options: { collectionId: '_pb_users_auth_', cascadeDelete: true, maxSelect: 1 } },
      { name: 'plan', type: 'relation', options: { collectionId: subscriptionPlansId, cascadeDelete: false, maxSelect: 1 } },
      { name: 'status', type: 'select', options: { values: ['active', 'expired', 'cancelled'] } },
      { name: 'start_date', type: 'date' },
      { name: 'end_date', type: 'date' },
      { name: 'remaining_credits', type: 'number' },
      { name: 'payment_id', type: 'text' },
      { name: 'auto_renew', type: 'bool' },
    ],
    listRule: '@request.auth.id != "" && user = @request.auth.id',
    viewRule: '@request.auth.id != "" && user = @request.auth.id',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id != ""',
    deleteRule: '@request.auth.id != ""',
  },
  // 使用記錄
  {
    name: 'usage_records',
    type: 'base',
    schema: [
      { name: 'user', type: 'relation', options: { collectionId: '_pb_users_auth_', cascadeDelete: true, maxSelect: 1 } },
      { name: 'type', type: 'select', options: { values: ['text', 'image', 'video'] } },
      { name: 'credits_used', type: 'number' },
      { name: 'request_data', type: 'json' },
      { name: 'response_summary', type: 'text' },
    ],
    listRule: '@request.auth.id != "" && user = @request.auth.id',
    viewRule: '@request.auth.id != "" && user = @request.auth.id',
    createRule: '@request.auth.id != ""',
    updateRule: null,
    deleteRule: null,
  },
  // 品牌資料
  {
    name: 'brand_profiles',
    type: 'base',
    schema: [
      { name: 'user', type: 'relation', options: { collectionId: '_pb_users_auth_', cascadeDelete: true, maxSelect: 1 } },
      { name: 'company_name', type: 'text', required: true },
      { name: 'website', type: 'url' },
      { name: 'logo', type: 'file', options: { maxSelect: 1, maxSize: 5242880, mimeTypes: ['image/jpeg', 'image/png', 'image/svg+xml'] } },
      { name: 'industry', type: 'relation', options: { collectionId: industriesId, cascadeDelete: false, maxSelect: 1 } },
      { name: 'description', type: 'text' },
      { name: 'brand_voice', type: 'text' },
      { name: 'keywords', type: 'json' },
      { name: 'colors', type: 'json' },
      { name: 'social_links', type: 'json' },
      { name: 'fetched_data', type: 'json' },
      { name: 'is_default', type: 'bool' },
    ],
    listRule: '@request.auth.id != "" && user = @request.auth.id',
    viewRule: '@request.auth.id != "" && user = @request.auth.id',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id != "" && user = @request.auth.id',
    deleteRule: '@request.auth.id != "" && user = @request.auth.id',
  },
  // 目標受眾
  {
    name: 'target_audiences',
    type: 'base',
    schema: [
      { name: 'user', type: 'relation', options: { collectionId: '_pb_users_auth_', cascadeDelete: true, maxSelect: 1 } },
      { name: 'name', type: 'text', required: true },
      { name: 'age_range', type: 'json' },
      { name: 'gender', type: 'select', options: { values: ['all', 'male', 'female'] } },
      { name: 'locations', type: 'json' },
      { name: 'interests', type: 'json' },
      { name: 'behaviors', type: 'json' },
      { name: 'pain_points', type: 'json' },
    ],
    listRule: '@request.auth.id != "" && user = @request.auth.id',
    viewRule: '@request.auth.id != "" && user = @request.auth.id',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id != "" && user = @request.auth.id',
    deleteRule: '@request.auth.id != "" && user = @request.auth.id',
  },
  // 廣告格式
  {
    name: 'ad_formats',
    type: 'base',
    schema: [
      { name: 'platform', type: 'relation', options: { collectionId: adPlatformsId, cascadeDelete: true, maxSelect: 1 } },
      { name: 'name', type: 'json', required: true },
      { name: 'code', type: 'text' },
      { name: 'type', type: 'select', options: { values: ['image', 'video', 'carousel', 'story'] } },
      { name: 'dimensions', type: 'json' },
      { name: 'aspect_ratio', type: 'text' },
      { name: 'max_file_size', type: 'number' },
      { name: 'duration_limit', type: 'number' },
      { name: 'text_limits', type: 'json' },
      { name: 'description', type: 'json' },
      { name: 'is_active', type: 'bool' },
    ],
    listRule: '',
    viewRule: '',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id != ""',
    deleteRule: '@request.auth.id != ""',
  },
];

console.log('\n開始建立關聯 Collections...');

for (const collection of relatedCollections) {
  try {
    try {
      await pb.collections.getOne(collection.name);
      console.log(`⚠ Collection "${collection.name}" 已存在，跳過`);
      continue;
    } catch (e) {
      // 不存在，繼續建立
    }

    await pb.collections.create(collection);
    console.log(`✓ 已建立 Collection: ${collection.name}`);
  } catch (error) {
    console.error(`✗ 建立 Collection 失敗: ${collection.name}`, error.message);
  }
}

// 取得更多 IDs
let brandProfilesId = '';
let adFormatsId = '';
let targetAudiencesId = '';

try {
  brandProfilesId = (await pb.collections.getOne('brand_profiles')).id;
  adFormatsId = (await pb.collections.getOne('ad_formats')).id;
  targetAudiencesId = (await pb.collections.getOne('target_audiences')).id;
} catch (e) {}

// 專案相關 Collections
const projectCollections = [
  // 專案
  {
    name: 'projects',
    type: 'base',
    schema: [
      { name: 'user', type: 'relation', options: { collectionId: '_pb_users_auth_', cascadeDelete: true, maxSelect: 1 } },
      { name: 'name', type: 'text', required: true },
      { name: 'brand', type: 'relation', options: { collectionId: brandProfilesId, cascadeDelete: false, maxSelect: 1 } },
      { name: 'platform', type: 'relation', options: { collectionId: adPlatformsId, cascadeDelete: false, maxSelect: 1 } },
      { name: 'format', type: 'relation', options: { collectionId: adFormatsId, cascadeDelete: false, maxSelect: 1 } },
      { name: 'audience', type: 'relation', options: { collectionId: targetAudiencesId, cascadeDelete: false, maxSelect: 1 } },
      { name: 'objective', type: 'select', options: { values: ['awareness', 'traffic', 'conversion', 'engagement'] } },
      { name: 'status', type: 'select', options: { values: ['draft', 'generating', 'completed', 'archived'] } },
    ],
    listRule: '@request.auth.id != "" && user = @request.auth.id',
    viewRule: '@request.auth.id != "" && user = @request.auth.id',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id != "" && user = @request.auth.id',
    deleteRule: '@request.auth.id != "" && user = @request.auth.id',
  },
];

console.log('\n開始建立專案 Collections...');

for (const collection of projectCollections) {
  try {
    try {
      await pb.collections.getOne(collection.name);
      console.log(`⚠ Collection "${collection.name}" 已存在，跳過`);
      continue;
    } catch (e) {}

    await pb.collections.create(collection);
    console.log(`✓ 已建立 Collection: ${collection.name}`);
  } catch (error) {
    console.error(`✗ 建立 Collection 失敗: ${collection.name}`, error.message);
  }
}

// 取得 projects ID
let projectsId = '';
try {
  projectsId = (await pb.collections.getOne('projects')).id;
} catch (e) {}

// 內容和對話 Collections
const contentCollections = [
  // 生成內容
  {
    name: 'generated_contents',
    type: 'base',
    schema: [
      { name: 'project', type: 'relation', options: { collectionId: projectsId, cascadeDelete: true, maxSelect: 1 } },
      { name: 'type', type: 'select', options: { values: ['text', 'image', 'video'] } },
      { name: 'version', type: 'number' },
      { name: 'content', type: 'json' },
      { name: 'file', type: 'file', options: { maxSelect: 1, maxSize: 52428800 } },
      { name: 'thumbnail', type: 'file', options: { maxSelect: 1, maxSize: 5242880, mimeTypes: ['image/jpeg', 'image/png'] } },
      { name: 'prompt_used', type: 'text' },
      { name: 'ai_model', type: 'text' },
      { name: 'is_favorite', type: 'bool' },
      { name: 'status', type: 'select', options: { values: ['pending', 'completed', 'failed'] } },
      { name: 'error_message', type: 'text' },
    ],
    listRule: '@request.auth.id != ""',
    viewRule: '@request.auth.id != ""',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id != ""',
    deleteRule: '@request.auth.id != ""',
  },
  // 對話
  {
    name: 'conversations',
    type: 'base',
    schema: [
      { name: 'user', type: 'relation', options: { collectionId: '_pb_users_auth_', cascadeDelete: true, maxSelect: 1 } },
      { name: 'project', type: 'relation', options: { collectionId: projectsId, cascadeDelete: true, maxSelect: 1 } },
      { name: 'title', type: 'text' },
      { name: 'context', type: 'json' },
      { name: 'status', type: 'select', options: { values: ['active', 'archived'] } },
    ],
    listRule: '@request.auth.id != "" && user = @request.auth.id',
    viewRule: '@request.auth.id != "" && user = @request.auth.id',
    createRule: '@request.auth.id != ""',
    updateRule: '@request.auth.id != "" && user = @request.auth.id',
    deleteRule: '@request.auth.id != "" && user = @request.auth.id',
  },
];

console.log('\n開始建立內容 Collections...');

for (const collection of contentCollections) {
  try {
    try {
      await pb.collections.getOne(collection.name);
      console.log(`⚠ Collection "${collection.name}" 已存在，跳過`);
      continue;
    } catch (e) {}

    await pb.collections.create(collection);
    console.log(`✓ 已建立 Collection: ${collection.name}`);
  } catch (error) {
    console.error(`✗ 建立 Collection 失敗: ${collection.name}`, error.message);
  }
}

// 取得 conversations ID
let conversationsId = '';
try {
  conversationsId = (await pb.collections.getOne('conversations')).id;
} catch (e) {}

// 訊息 Collection
const messageCollection = {
  name: 'messages',
  type: 'base',
  schema: [
    { name: 'conversation', type: 'relation', options: { collectionId: conversationsId, cascadeDelete: true, maxSelect: 1 } },
    { name: 'role', type: 'select', options: { values: ['user', 'assistant', 'system'] } },
    { name: 'content', type: 'text', required: true },
    { name: 'attachments', type: 'file', options: { maxSelect: 5, maxSize: 10485760 } },
    { name: 'metadata', type: 'json' },
  ],
  listRule: '@request.auth.id != ""',
  viewRule: '@request.auth.id != ""',
  createRule: '@request.auth.id != ""',
  updateRule: null,
  deleteRule: '@request.auth.id != ""',
};

try {
  try {
    await pb.collections.getOne('messages');
    console.log(`⚠ Collection "messages" 已存在，跳過`);
  } catch (e) {
    await pb.collections.create(messageCollection);
    console.log(`✓ 已建立 Collection: messages`);
  }
} catch (error) {
  console.error(`✗ 建立 Collection 失敗: messages`, error.message);
}

console.log('\n========================================');
console.log('所有 Collections 建立完成！');
console.log('========================================');

// 新增初始資料
console.log('\n開始新增初始資料...');

// 新增廣告平台
const platforms = [
  { name: 'Meta (Facebook/Instagram)', code: 'meta', icon: 'bi-meta', is_active: true },
  { name: 'Google Ads', code: 'google', icon: 'bi-google', is_active: true },
  { name: 'LINE', code: 'line', icon: 'bi-line', is_active: true },
  { name: 'TikTok', code: 'tiktok', icon: 'bi-tiktok', is_active: true },
];

for (const platform of platforms) {
  try {
    await pb.collection('ad_platforms').create(platform);
    console.log(`✓ 新增平台: ${platform.name}`);
  } catch (e) {
    if (!e.message.includes('exists')) {
      console.error(`✗ 新增平台失敗: ${platform.name}`, e.message);
    }
  }
}

// 新增產業分類
const industries = [
  { name: { 'zh-TW': '零售業', en: 'Retail' }, icon: 'bi-shop', sort_order: 1, is_active: true },
  { name: { 'zh-TW': '餐飲業', en: 'Food & Beverage' }, icon: 'bi-cup-straw', sort_order: 2, is_active: true },
  { name: { 'zh-TW': '科技業', en: 'Technology' }, icon: 'bi-cpu', sort_order: 3, is_active: true },
  { name: { 'zh-TW': '服務業', en: 'Services' }, icon: 'bi-people', sort_order: 4, is_active: true },
  { name: { 'zh-TW': '醫療保健', en: 'Healthcare' }, icon: 'bi-hospital', sort_order: 5, is_active: true },
  { name: { 'zh-TW': '教育培訓', en: 'Education' }, icon: 'bi-mortarboard', sort_order: 6, is_active: true },
  { name: { 'zh-TW': '金融業', en: 'Finance' }, icon: 'bi-bank', sort_order: 7, is_active: true },
  { name: { 'zh-TW': '房地產', en: 'Real Estate' }, icon: 'bi-building', sort_order: 8, is_active: true },
  { name: { 'zh-TW': '旅遊業', en: 'Travel' }, icon: 'bi-airplane', sort_order: 9, is_active: true },
  { name: { 'zh-TW': '美容保養', en: 'Beauty' }, icon: 'bi-stars', sort_order: 10, is_active: true },
  { name: { 'zh-TW': '電商', en: 'E-commerce' }, icon: 'bi-cart', sort_order: 11, is_active: true },
  { name: { 'zh-TW': '其他', en: 'Other' }, icon: 'bi-three-dots', sort_order: 99, is_active: true },
];

for (const industry of industries) {
  try {
    await pb.collection('industries').create(industry);
    console.log(`✓ 新增產業: ${industry.name['zh-TW']}`);
  } catch (e) {
    if (!e.message.includes('exists')) {
      console.error(`✗ 新增產業失敗: ${industry.name['zh-TW']}`, e.message);
    }
  }
}

// 新增訂閱方案
const plans = [
  {
    name: { 'zh-TW': '免費體驗', en: 'Free Trial' },
    description: { 'zh-TW': '體驗基本功能', en: 'Try basic features' },
    type: 'credits',
    price: 0,
    credits_amount: 10,
    features: { 'zh-TW': ['10 點免費額度', '基本文案生成', '標準圖片尺寸'], en: ['10 free credits', 'Basic copywriting', 'Standard image sizes'] },
    ai_text_limit: 10,
    ai_image_limit: 5,
    ai_video_limit: 0,
    is_active: true,
    sort_order: 1,
  },
  {
    name: { 'zh-TW': '專業月費', en: 'Pro Monthly' },
    description: { 'zh-TW': '適合中小企業', en: 'For small businesses' },
    type: 'monthly',
    price: 1990,
    credits_amount: 0,
    features: { 'zh-TW': ['無限文案生成', '每月 100 張圖片', '每月 20 部影片', '所有平台支援'], en: ['Unlimited copywriting', '100 images/month', '20 videos/month', 'All platforms'] },
    ai_text_limit: -1,
    ai_image_limit: 100,
    ai_video_limit: 20,
    is_active: true,
    sort_order: 2,
  },
  {
    name: { 'zh-TW': '專業年費', en: 'Pro Yearly' },
    description: { 'zh-TW': '年繳享優惠', en: 'Save with yearly' },
    type: 'yearly',
    price: 19900,
    credits_amount: 0,
    features: { 'zh-TW': ['無限文案生成', '每月 150 張圖片', '每月 30 部影片', '所有平台支援', '優先客服'], en: ['Unlimited copywriting', '150 images/month', '30 videos/month', 'All platforms', 'Priority support'] },
    ai_text_limit: -1,
    ai_image_limit: 150,
    ai_video_limit: 30,
    is_active: true,
    sort_order: 3,
  },
  {
    name: { 'zh-TW': '點數包', en: 'Credit Pack' },
    description: { 'zh-TW': '按需購買', en: 'Pay as you go' },
    type: 'credits',
    price: 990,
    credits_amount: 100,
    features: { 'zh-TW': ['100 點額度', '文案 1 點/次', '圖片 2 點/張', '影片 5 點/部'], en: ['100 credits', '1 credit/copy', '2 credits/image', '5 credits/video'] },
    ai_text_limit: -1,
    ai_image_limit: -1,
    ai_video_limit: -1,
    is_active: true,
    sort_order: 4,
  },
];

for (const plan of plans) {
  try {
    await pb.collection('subscription_plans').create(plan);
    console.log(`✓ 新增方案: ${plan.name['zh-TW']}`);
  } catch (e) {
    if (!e.message.includes('exists')) {
      console.error(`✗ 新增方案失敗: ${plan.name['zh-TW']}`, e.message);
    }
  }
}

console.log('\n========================================');
console.log('初始資料建立完成！');
console.log('========================================');
