import { test, expect } from '@playwright/test';

const BASE_URL = 'http://127.0.0.1:5173';
const API_URL = 'http://127.0.0.1:3000';

// ========== Helper: Login ==========
async function login(page: any) {
  await page.goto(`${BASE_URL}/login`);
  await page.waitForSelector('text=欢迎回来');
  await page.fill('input[placeholder="手机号"]', '13800138000');
  await page.fill('input[placeholder="密码"]', 'Test@123456');
  await page.click('button:has-text("登录")');
  await page.waitForURL(`${BASE_URL}/`);
}

// ========== Test Suite 1: 首页 ==========
test.describe('首页', () => {
  test('页面加载正常', async ({ page }) => {
    await page.goto(BASE_URL);
    await expect(page.locator('text=译心')).toBeVisible();
    await expect(page.locator('text=让沟通更清晰，让关系更靠近')).toBeVisible();
    await expect(page.locator('text=核心功能')).toBeVisible();
  });

  test('核心功能入口可点击', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.click('button:has-text("发前优化")');
    await page.waitForURL(`${BASE_URL}/translate/optimize`);
    await expect(page.locator('text=发前优化').first()).toBeVisible();
  });

  test('底部导航栏', async ({ page }) => {
    await page.goto(BASE_URL);
    const nav = page.locator('nav');
    await expect(nav.locator('text=首页')).toBeVisible();
    await expect(nav.locator('text=转译')).toBeVisible();
    await expect(nav.locator('text=情境')).toBeVisible();
    await expect(nav.locator('text=我的')).toBeVisible();
  });

  test('场景卡片可点击', async ({ page }) => {
    await page.goto(BASE_URL);
    const card = page.locator('h3:has-text("冷战后怎么开口")').first();
    await expect(card).toBeVisible();
    await card.click();
    await page.waitForURL(/\/scenarios\//);
  });

  test('场景标签切换', async ({ page }) => {
    await page.goto(BASE_URL);
    await expect(page.locator('text=亲密关系沟通')).toBeVisible();
    await page.click('button:has-text("青年职场沟通")');
    await expect(page.locator('text=青年职场沟通')).toBeVisible();
    await page.click('button:has-text("近期热门情境")');
    await expect(page.locator('text=近期热门情境')).toBeVisible();
  });

  test('通知铃铛跳转', async ({ page }) => {
    await page.goto(BASE_URL);
    // The bell button has a red badge with "1"
    await page.locator('button').filter({ has: page.locator('svg') }).nth(0).click();
    await page.waitForURL(`${BASE_URL}/notifications`);
    await expect(page.locator('text=消息通知')).toBeVisible();
  });
});

// ========== Test Suite 2: 登录 ==========
test.describe('登录', () => {
  test('登录页面加载', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await expect(page.locator('text=欢迎回来')).toBeVisible();
    await expect(page.locator('input[placeholder="手机号"]')).toBeVisible();
    await expect(page.locator('input[placeholder="密码"]')).toBeVisible();
  });

  test('使用测试账号登录成功', async ({ page }) => {
    await login(page);
    // HomePage shows first char of nickname in avatar
    await expect(page.locator('text=赵').first()).toBeVisible();
  });

  test('登录后 localStorage 有 token', async ({ page }) => {
    await login(page);
    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).toBeTruthy();
  });

  test('错误密码登录失败', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[placeholder="手机号"]', '13800138000');
    await page.fill('input[placeholder="密码"]', 'wrongpassword');
    await page.click('button:has-text("登录")');
    await expect(page.locator('[data-testid="login-error"]')).toContainText('手机号或密码错误');
  });
});

// ========== Test Suite 3: 发前优化 ==========
test.describe('发前优化', () => {
  test('页面加载和场景切换', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/translate`);
    await expect(page.locator('text=发前优化').first()).toBeVisible();
    await expect(page.locator('text=收后解码').first()).toBeVisible();
    await expect(page.locator('text=亲密关系')).toBeVisible();
    await expect(page.locator('text=切换场景')).toBeVisible();
  });

  test('使用记录按钮跳转', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/translate/optimize`);
    await page.click('button:has-text("使用记录")');
    await page.waitForURL(`${BASE_URL}/reports`);
    await expect(page.locator('text=沟通复盘与成长报告')).toBeVisible();
  });

  test('输入消息并提交一键转译', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/translate/optimize`);
    // Mock AI response for fast and reliable UI testing
    await page.route('**/api/v1/translations', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 200,
          data: {
            id: 'test-id',
            scene_type: 'intimate',
            original_text: '测试消息',
            optimized_versions: [
              { style: 'gentle', style_name: '温和版', style_desc: '降低攻击性', text: '温和版测试文本', reason: '更柔和' },
              { style: 'sincere', style_name: '真诚版', style_desc: '表达真实感受', text: '真诚版测试文本', reason: '更真诚' },
              { style: 'rational', style_name: '理性版', style_desc: '减少情绪化', text: '理性版测试文本', reason: '更理性' },
            ],
            suggestions: { timing: '随时', tone: '平和', prediction: '对方会理解' },
          },
        }),
      });
    });
    await page.fill('textarea[placeholder="输入你想说的话..."]', '测试消息');
    await page.click('button:has-text("一键转译")');
    await page.waitForSelector('text=AI为你优化');
    await expect(page.locator('text=温和版').first()).toBeVisible();
    await expect(page.locator('text=真诚版').first()).toBeVisible();
    await expect(page.locator('text=理性版').first()).toBeVisible();
    await expect(page.locator('text=发送建议')).toBeVisible();
    // Check horizontal suggestion cards
    await expect(page.locator('text=发送时间')).toBeVisible();
    await expect(page.locator('text=补充语气')).toBeVisible();
    await expect(page.locator('text=预判回应')).toBeVisible();
    // Check bottom action buttons
    await expect(page.locator('text=保存草稿')).toBeVisible();
    await expect(page.locator('button:has-text("发送")')).toBeVisible();
  });

  test('使用功能', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/translate/optimize`);
    // Use a single route handler that distinguishes by URL and method
    await page.route('**/api/v1/translations**', async (route) => {
      const url = route.request().url();
      const method = route.request().method();
      if (url.includes('/test-id/use') && method === 'PUT') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ code: 200, data: { success: true } }),
        });
        return;
      }
      if (url.endsWith('/translations') || url.endsWith('/translations/')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            code: 200,
            data: {
              id: 'test-id',
              scene_type: 'intimate',
              original_text: '测试消息',
              optimized_versions: [
                { style: 'gentle', style_name: '温和版', style_desc: '降低攻击性', text: '温和版测试文本', reason: '更柔和' },
              ],
              suggestions: { timing: '随时', tone: '平和', prediction: '对方会理解' },
            },
          }),
        });
        return;
      }
      await route.continue();
    });
    await page.fill('textarea[placeholder="输入你想说的话..."]', '测试消息');
    await page.click('button:has-text("一键转译")');
    await page.waitForSelector('button:has-text("使用"):not(:has-text("记录"))');
    await page.locator('button:has-text("使用"):not(:has-text("记录"))').first().click();
    await expect(page.locator('text=已使用')).toBeVisible();
  });

  test('换一换重新生成', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/translate/optimize`);
    await page.route('**/api/v1/translations', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 200,
          data: {
            id: 'test-id',
            scene_type: 'intimate',
            original_text: '测试消息',
            optimized_versions: [
              { style: 'gentle', style_name: '温和版', style_desc: '降低攻击性', text: '温和版测试文本', reason: '更柔和' },
            ],
            suggestions: { timing: '随时', tone: '平和', prediction: '对方会理解' },
          },
        }),
      });
    });
    await page.fill('textarea[placeholder="输入你想说的话..."]', '测试消息');
    await page.click('button:has-text("一键转译")');
    await page.waitForSelector('text=换一换');
    await page.click('text=换一换');
  });

  test('字数统计', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/translate`);
    await page.fill('textarea[placeholder="输入你想说的话..."]', '你好');
    await expect(page.locator('text=2/500')).toBeVisible();
  });
});

// ========== Test Suite 4: 收后解码 ==========
test.describe('收后解码', () => {
  test('身份选择', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/translate/decode`);
    await expect(page.locator('text=恋人/暧昧对象')).toBeVisible();
    await expect(page.locator('text=HR/面试官')).toBeVisible();
    await expect(page.locator('text=上级/老师')).toBeVisible();
    await expect(page.locator('text=同学/朋友')).toBeVisible();
  });

  test('输入对方消息并解码', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/translate/decode`);
    await page.route('**/api/v1/decodings', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 200,
          data: {
            id: 'test-decode-id',
            original_text: '我已经休息了，你玩吧',
            surface_meaning: '对方说自己已经休息了',
            emotion_analysis: { emotion: '失落', intensity: 3, description: '感觉被冷落' },
            underlying_need: '希望被陪伴和关注',
            suggested_replies: [
              { strategy: '温柔陪伴', text: '那我不打扰你休息啦，明天聊~' },
            ],
          },
        }),
      });
    });
    await page.fill('textarea[placeholder="粘贴对方的消息..."]', '我已经休息了，你玩吧');
    await page.click('button:has-text("一键解码")');
    await page.waitForSelector('text=表层意思');
    await expect(page.locator('text=情绪解码').first()).toBeVisible();
    await expect(page.locator('text=潜在需求').first()).toBeVisible();
    // Check copy and regenerate buttons on surface meaning
    await expect(page.locator('text=复制').first()).toBeVisible();
    await expect(page.locator('text=重新生成')).toBeVisible();
  });
});

// ========== Test Suite 5: 情景方案 ==========
test.describe('情景方案', () => {
  test('列表页加载', async ({ page }) => {
    await page.goto(`${BASE_URL}/scenarios`);
    await expect(page.locator('text=关系修复与情景应答')).toBeVisible();
    await expect(page.locator('text=冷战后怎么开口').first()).toBeVisible();
  });

  test('分类筛选', async ({ page }) => {
    await page.goto(`${BASE_URL}/scenarios`);
    await page.click('button:has-text("冷战和好")');
    await expect(page.locator('text=冷战后怎么开口').first()).toBeVisible();
    await page.click('button:has-text("青年职场")');
    await expect(page.locator('text=如何礼貌拒绝').first()).toBeVisible();
  });

  test('搜索功能', async ({ page }) => {
    await page.goto(`${BASE_URL}/scenarios`);
    await page.fill('input[placeholder="请输入话题或关键词"]', '冷战');
    await expect(page.locator('text=冷战后怎么开口')).toBeVisible();
  });

  test('详情页内容完整', async ({ page }) => {
    await page.goto(`${BASE_URL}/scenarios/1`);
    await expect(page.locator('text=冷战后怎么开口').first()).toBeVisible();
    await expect(page.locator('text=解决步骤')).toBeVisible();
    await expect(page.locator('text=沟通小贴士')).toBeVisible();
    await expect(page.locator('text=可直接使用的模板')).toBeVisible();
    await expect(page.locator('text=常见误区')).toBeVisible();
  });

  test('收藏功能', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/scenarios/1`);
    // Mock favorite check endpoint
    await page.route('**/api/v1/scenarios/1/favorite', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ code: 200, data: { isFavorited: false } }),
        });
      } else {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ code: 200, data: { success: true } }),
        });
      }
    });
    await page.waitForTimeout(500);
    // The heart button is the second button on the page (first is back button)
    const heartButton = page.locator('button').nth(1);
    await expect(heartButton).toBeVisible();
    // Check initial class does not contain 'fill'
    const svgBefore = heartButton.locator('svg');
    const classBefore = await svgBefore.getAttribute('class');
    expect(classBefore).not.toContain('fill');
    await heartButton.click();
    // After clicking, the heart svg class should contain 'fill'
    const classAfter = await svgBefore.getAttribute('class');
    expect(classAfter).toContain('fill');
  });
});

// ========== Test Suite 6: 个人中心 ==========
test.describe('个人中心', () => {
  test('未登录状态', async ({ page }) => {
    await page.goto(`${BASE_URL}/profile`);
    await expect(page.locator('text=欢迎来到译心')).toBeVisible();
    await expect(page.locator('text=登录 / 注册')).toBeVisible();
  });

  test('登录后展示用户信息', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/profile`);
    await expect(page.locator('text=赵同学')).toBeVisible();
    await expect(page.locator('text=138****8000')).toBeVisible();
  });

  test('使用统计展示', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/profile`);
    await expect(page.locator('text=发前优化').first()).toBeVisible();
    await expect(page.locator('text=收后解码').first()).toBeVisible();
    await expect(page.locator('text=沟通报告').first()).toBeVisible();
    await expect(page.locator('text=我的收藏').first()).toBeVisible();
  });

  test('统计卡片可点击跳转', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/profile`);
    // 发前优化 stats card navigates to /reports
    await page.locator('button:has-text("发前优化")').first().click();
    await page.waitForURL(`${BASE_URL}/reports`);
    await page.goto(`${BASE_URL}/profile`);
    // 我的收藏 stats card navigates to /favorites
    await page.locator('button:has-text("我的收藏")').first().click();
    await page.waitForURL(`${BASE_URL}/favorites`);
  });

  test('退出登录', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/profile`);
    await page.click('text=退出登录');
    await page.waitForURL(`${BASE_URL}/`);
    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).toBeNull();
  });
});

// ========== Test Suite 7: 沟通报告 ==========
test.describe('沟通报告', () => {
  test('页面加载和标签切换', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/reports`);
    await expect(page.locator('text=沟通复盘与成长报告')).toBeVisible();
    await expect(page.locator('text=沟通报告')).toBeVisible();
    await expect(page.locator('text=成长周报')).toBeVisible();
    await expect(page.locator('text=AI语料库')).toBeVisible();
    // Switch to weekly tab
    await page.click('button:has-text("成长周报")');
    await expect(page.locator('text=成长周报').first()).toBeVisible();
    // Switch to corpus tab
    await page.click('button:has-text("AI语料库")');
    await expect(page.locator('text=冷战破冰')).toBeVisible();
  });
});

// ========== Test Suite 8: 我的收藏 ==========
test.describe('我的收藏', () => {
  test('页面加载', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/favorites`);
    await expect(page.locator('text=我的收藏')).toBeVisible();
  });
});

// ========== Test Suite 9: 会员中心 ==========
test.describe('会员中心', () => {
  test('页面加载', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/membership`);
    await expect(page.locator('text=会员中心')).toBeVisible();
    await expect(page.locator('text=免费版')).toBeVisible();
  });
});

// ========== Test Suite 10: 消息通知 ==========
test.describe('消息通知', () => {
  test('页面加载', async ({ page }) => {
    await page.goto(`${BASE_URL}/notifications`);
    await expect(page.locator('text=消息通知')).toBeVisible();
    await expect(page.locator('text=欢迎来到译心')).toBeVisible();
    await expect(page.locator('text=每日任务提醒')).toBeVisible();
  });
});

// ========== Test Suite 11: API 接口 ==========
test.describe('API 接口', () => {
  test('登录接口', async ({ request }) => {
    const res = await request.post(`${API_URL}/api/v1/auth/login`, {
      data: { phone: '13800138000', password: 'Test@123456' },
    });
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.code).toBe(200);
    expect(body.data.token).toBeTruthy();
  });

  test('场景列表接口', async ({ request }) => {
    const res = await request.get(`${API_URL}/api/v1/scenarios`);
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.data.items.length).toBeGreaterThan(0);
  });

  test('AI 转译接口', async ({ request }) => {
    test.setTimeout(90000);
    const loginRes = await request.post(`${API_URL}/api/v1/auth/login`, {
      data: { phone: '13800138000', password: 'Test@123456' },
    });
    const loginBody = await loginRes.json();
    const token = loginBody.data.token;

    const res = await request.post(`${API_URL}/api/v1/translations`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { scene_type: 'intimate', original_text: '测试消息' },
    });
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.data.optimized_versions).toBeTruthy();
  });

  test('AI 解码接口', async ({ request }) => {
    test.setTimeout(90000);
    const loginRes = await request.post(`${API_URL}/api/v1/auth/login`, {
      data: { phone: '13800138000', password: 'Test@123456' },
    });
    const loginBody = await loginRes.json();
    const token = loginBody.data.token;

    const res = await request.post(`${API_URL}/api/v1/decodings`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { original_text: '我已经休息了', partner_role: 'lover' },
    });
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.data.surface_meaning).toBeTruthy();
  });
});

// ========== Test Suite 12: 导航流程 ==========
test.describe('导航流程', () => {
  test('首页 -> 转译 -> 首页', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.locator('nav').locator('text=转译').click();
    await page.waitForURL(`${BASE_URL}/translate`);
    await page.locator('nav').locator('text=首页').click();
    await page.waitForURL(`${BASE_URL}/`);
  });

  test('首页 -> 情境 -> 详情 -> 返回', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.locator('nav').locator('text=情境').click();
    await page.waitForURL(`${BASE_URL}/scenarios`);
    await page.locator('text=冷战后怎么开口').first().click();
    await page.waitForURL(/\/scenarios\//);
    // Wait for detail page content to load before clicking back
    await expect(page.locator('text=解决步骤')).toBeVisible();
    await page.locator('button').first().click(); // ArrowLeft back button
    await page.waitForURL(`${BASE_URL}/scenarios`, { waitUntil: 'commit' });
  });
});
