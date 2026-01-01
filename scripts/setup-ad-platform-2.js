import PocketBase from 'pocketbase';

const pb = new PocketBase('https://ddcddk112.zeabur.app');

await pb.admins.authWithPassword('mobetat30287@gmail.com', 'asd12345678');
console.log('已登入超級管理員');

// 取得現有 Collections 的 IDs
let industriesId = '';
let adPlatformsId = '';

try {
  industriesId = (await pb.collections.getOne('industries')).id;
  console.log('industries ID:', industriesId);
} catch (e) { console.log('找不到 industries'); }

try {
  adPlatformsId = (await pb.collections.getOne('ad_platforms')).id;
  console.log('ad_platforms ID:', adPlatformsId);
} catch (e) { console.log('找不到 ad_platforms'); }

// 建立 subscription_plans
console.log('\n建立 subscription_plans...');
try {
  await pb.collections.getOne('subscription_plans');
  console.log('subscription_plans 已存在');
} catch (e) {
  try {
    await pb.collections.create({
      name: 'subscription_plans',
      type: 'base',
      schema: [
        { name: 'name', type: 'json', required: true },
        { name: 'description', type: 'json' },
        { name: 'type', type: 'select', options: { maxSelect: 1, values: ['monthly', 'yearly', 'credits'] } },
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
    });
    console.log('✓ subscription_plans 建立成功');
  } catch (err) {
    console.error('✗ subscription_plans 建立失敗:', err.response || err.message);
  }
}

// 建立 api_configs
console.log('\n建立 api_configs...');
try {
  await pb.collections.getOne('api_configs');
  console.log('api_configs 已存在');
} catch (e) {
  try {
    await pb.collections.create({
      name: 'api_configs',
      type: 'base',
      schema: [
        { name: 'name', type: 'text', required: true },
        { name: 'type', type: 'select', options: { maxSelect: 1, values: ['text_ai', 'image_ai', 'video_ai', 'search'] } },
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
    });
    console.log('✓ api_configs 建立成功');
  } catch (err) {
    console.error('✗ api_configs 建立失敗:', err.response || err.message);
  }
}

// 取得 subscription_plans ID
let subscriptionPlansId = '';
try {
  subscriptionPlansId = (await pb.collections.getOne('subscription_plans')).id;
  console.log('\nsubscription_plans ID:', subscriptionPlansId);
} catch (e) {}

// 建立 user_subscriptions
console.log('\n建立 user_subscriptions...');
try {
  await pb.collections.getOne('user_subscriptions');
  console.log('user_subscriptions 已存在');
} catch (e) {
  try {
    await pb.collections.create({
      name: 'user_subscriptions',
      type: 'base',
      schema: [
        { name: 'user', type: 'relation', options: { collectionId: '_pb_users_auth_', cascadeDelete: true, maxSelect: 1 } },
        { name: 'plan', type: 'relation', options: { collectionId: subscriptionPlansId, cascadeDelete: false, maxSelect: 1 } },
        { name: 'status', type: 'select', options: { maxSelect: 1, values: ['active', 'expired', 'cancelled'] } },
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
    });
    console.log('✓ user_subscriptions 建立成功');
  } catch (err) {
    console.error('✗ user_subscriptions 建立失敗:', err.response || err.message);
  }
}

// 建立 usage_records
console.log('\n建立 usage_records...');
try {
  await pb.collections.getOne('usage_records');
  console.log('usage_records 已存在');
} catch (e) {
  try {
    await pb.collections.create({
      name: 'usage_records',
      type: 'base',
      schema: [
        { name: 'user', type: 'relation', options: { collectionId: '_pb_users_auth_', cascadeDelete: true, maxSelect: 1 } },
        { name: 'type', type: 'select', options: { maxSelect: 1, values: ['text', 'image', 'video'] } },
        { name: 'credits_used', type: 'number' },
        { name: 'request_data', type: 'json' },
        { name: 'response_summary', type: 'text' },
      ],
      listRule: '@request.auth.id != "" && user = @request.auth.id',
      viewRule: '@request.auth.id != "" && user = @request.auth.id',
      createRule: '@request.auth.id != ""',
      updateRule: '',
      deleteRule: '',
    });
    console.log('✓ usage_records 建立成功');
  } catch (err) {
    console.error('✗ usage_records 建立失敗:', err.response || err.message);
  }
}

// 建立 target_audiences
console.log('\n建立 target_audiences...');
try {
  await pb.collections.getOne('target_audiences');
  console.log('target_audiences 已存在');
} catch (e) {
  try {
    await pb.collections.create({
      name: 'target_audiences',
      type: 'base',
      schema: [
        { name: 'user', type: 'relation', options: { collectionId: '_pb_users_auth_', cascadeDelete: true, maxSelect: 1 } },
        { name: 'name', type: 'text', required: true },
        { name: 'age_range', type: 'json' },
        { name: 'gender', type: 'select', options: { maxSelect: 1, values: ['all', 'male', 'female'] } },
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
    });
    console.log('✓ target_audiences 建立成功');
  } catch (err) {
    console.error('✗ target_audiences 建立失敗:', err.response || err.message);
  }
}

// 建立 ad_formats
console.log('\n建立 ad_formats...');
try {
  await pb.collections.getOne('ad_formats');
  console.log('ad_formats 已存在');
} catch (e) {
  try {
    await pb.collections.create({
      name: 'ad_formats',
      type: 'base',
      schema: [
        { name: 'platform', type: 'relation', options: { collectionId: adPlatformsId, cascadeDelete: true, maxSelect: 1 } },
        { name: 'name', type: 'json', required: true },
        { name: 'code', type: 'text' },
        { name: 'type', type: 'select', options: { maxSelect: 1, values: ['image', 'video', 'carousel', 'story'] } },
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
    });
    console.log('✓ ad_formats 建立成功');
  } catch (err) {
    console.error('✗ ad_formats 建立失敗:', err.response || err.message);
  }
}

// 取得更多 IDs
let brandProfilesId = '';
let adFormatsId = '';
let targetAudiencesId = '';

try {
  brandProfilesId = (await pb.collections.getOne('brand_profiles')).id;
  console.log('\nbrand_profiles ID:', brandProfilesId);
} catch (e) {}

try {
  adFormatsId = (await pb.collections.getOne('ad_formats')).id;
  console.log('ad_formats ID:', adFormatsId);
} catch (e) {}

try {
  targetAudiencesId = (await pb.collections.getOne('target_audiences')).id;
  console.log('target_audiences ID:', targetAudiencesId);
} catch (e) {}

// 建立 projects
console.log('\n建立 projects...');
try {
  await pb.collections.getOne('projects');
  console.log('projects 已存在');
} catch (e) {
  try {
    await pb.collections.create({
      name: 'projects',
      type: 'base',
      schema: [
        { name: 'user', type: 'relation', options: { collectionId: '_pb_users_auth_', cascadeDelete: true, maxSelect: 1 } },
        { name: 'name', type: 'text', required: true },
        { name: 'brand', type: 'relation', options: { collectionId: brandProfilesId, cascadeDelete: false, maxSelect: 1 } },
        { name: 'platform', type: 'relation', options: { collectionId: adPlatformsId, cascadeDelete: false, maxSelect: 1 } },
        { name: 'format', type: 'relation', options: { collectionId: adFormatsId, cascadeDelete: false, maxSelect: 1 } },
        { name: 'audience', type: 'relation', options: { collectionId: targetAudiencesId, cascadeDelete: false, maxSelect: 1 } },
        { name: 'objective', type: 'select', options: { maxSelect: 1, values: ['awareness', 'traffic', 'conversion', 'engagement'] } },
        { name: 'status', type: 'select', options: { maxSelect: 1, values: ['draft', 'generating', 'completed', 'archived'] } },
      ],
      listRule: '@request.auth.id != "" && user = @request.auth.id',
      viewRule: '@request.auth.id != "" && user = @request.auth.id',
      createRule: '@request.auth.id != ""',
      updateRule: '@request.auth.id != "" && user = @request.auth.id',
      deleteRule: '@request.auth.id != "" && user = @request.auth.id',
    });
    console.log('✓ projects 建立成功');
  } catch (err) {
    console.error('✗ projects 建立失敗:', err.response || err.message);
  }
}

// 取得 projects ID
let projectsId = '';
try {
  projectsId = (await pb.collections.getOne('projects')).id;
  console.log('\nprojects ID:', projectsId);
} catch (e) {}

// 建立 generated_contents
console.log('\n建立 generated_contents...');
try {
  await pb.collections.getOne('generated_contents');
  console.log('generated_contents 已存在');
} catch (e) {
  try {
    await pb.collections.create({
      name: 'generated_contents',
      type: 'base',
      schema: [
        { name: 'project', type: 'relation', options: { collectionId: projectsId, cascadeDelete: true, maxSelect: 1 } },
        { name: 'type', type: 'select', options: { maxSelect: 1, values: ['text', 'image', 'video'] } },
        { name: 'version', type: 'number' },
        { name: 'content', type: 'json' },
        { name: 'file', type: 'file', options: { maxSelect: 1, maxSize: 52428800 } },
        { name: 'thumbnail', type: 'file', options: { maxSelect: 1, maxSize: 5242880, mimeTypes: ['image/jpeg', 'image/png'] } },
        { name: 'prompt_used', type: 'text' },
        { name: 'ai_model', type: 'text' },
        { name: 'is_favorite', type: 'bool' },
        { name: 'status', type: 'select', options: { maxSelect: 1, values: ['pending', 'completed', 'failed'] } },
        { name: 'error_message', type: 'text' },
      ],
      listRule: '@request.auth.id != ""',
      viewRule: '@request.auth.id != ""',
      createRule: '@request.auth.id != ""',
      updateRule: '@request.auth.id != ""',
      deleteRule: '@request.auth.id != ""',
    });
    console.log('✓ generated_contents 建立成功');
  } catch (err) {
    console.error('✗ generated_contents 建立失敗:', err.response || err.message);
  }
}

// 建立 conversations
console.log('\n建立 conversations...');
try {
  await pb.collections.getOne('conversations');
  console.log('conversations 已存在');
} catch (e) {
  try {
    await pb.collections.create({
      name: 'conversations',
      type: 'base',
      schema: [
        { name: 'user', type: 'relation', options: { collectionId: '_pb_users_auth_', cascadeDelete: true, maxSelect: 1 } },
        { name: 'project', type: 'relation', options: { collectionId: projectsId, cascadeDelete: true, maxSelect: 1 } },
        { name: 'title', type: 'text' },
        { name: 'context', type: 'json' },
        { name: 'status', type: 'select', options: { maxSelect: 1, values: ['active', 'archived'] } },
      ],
      listRule: '@request.auth.id != "" && user = @request.auth.id',
      viewRule: '@request.auth.id != "" && user = @request.auth.id',
      createRule: '@request.auth.id != ""',
      updateRule: '@request.auth.id != "" && user = @request.auth.id',
      deleteRule: '@request.auth.id != "" && user = @request.auth.id',
    });
    console.log('✓ conversations 建立成功');
  } catch (err) {
    console.error('✗ conversations 建立失敗:', err.response || err.message);
  }
}

// 取得 conversations ID
let conversationsId = '';
try {
  conversationsId = (await pb.collections.getOne('conversations')).id;
  console.log('\nconversations ID:', conversationsId);
} catch (e) {}

// 建立 messages
console.log('\n建立 messages...');
try {
  await pb.collections.getOne('messages');
  console.log('messages 已存在');
} catch (e) {
  try {
    await pb.collections.create({
      name: 'messages',
      type: 'base',
      schema: [
        { name: 'conversation', type: 'relation', options: { collectionId: conversationsId, cascadeDelete: true, maxSelect: 1 } },
        { name: 'role', type: 'select', options: { maxSelect: 1, values: ['user', 'assistant', 'system'] } },
        { name: 'content', type: 'text', required: true },
        { name: 'attachments', type: 'file', options: { maxSelect: 5, maxSize: 10485760 } },
        { name: 'metadata', type: 'json' },
      ],
      listRule: '@request.auth.id != ""',
      viewRule: '@request.auth.id != ""',
      createRule: '@request.auth.id != ""',
      updateRule: '',
      deleteRule: '@request.auth.id != ""',
    });
    console.log('✓ messages 建立成功');
  } catch (err) {
    console.error('✗ messages 建立失敗:', err.response || err.message);
  }
}

// 新增訂閱方案資料
console.log('\n新增訂閱方案...');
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
    console.log(`  方案 ${plan.name['zh-TW']} 可能已存在或錯誤:`, e.message);
  }
}

console.log('\n========================================');
console.log('設定完成！');
console.log('========================================');
