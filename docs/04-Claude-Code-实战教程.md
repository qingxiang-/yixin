# 用 Claude Code 从零构建「译心」—— 实战教程

> 这是一份实战记录，讲述如何用 Claude Code（Anthropic 的命令行 AI 编程助手）从零开始构建一个完整的 AI Web 应用。

---

## 一、项目简介

「译心」是一个面向青年的 AI 沟通辅助平台，核心功能：

- **发前优化**：输入你想说的话，AI 提供温和/真诚/理性等多种表达版本
- **收后解码**：输入对方发来的消息，AI 解析其情绪、潜在需求并建议回应
- **情境方案库**：预设的沟通场景模板（亲密关系、职场沟通等），支持收藏和分类筛选
- **沟通报告**：记录沟通历史，提供成长周报
- **会员中心 / 消息通知 / 个人中心**

**技术栈**：React 18 + Vite + Tailwind CSS v4（前端） / Fastify + SQLite + Prisma（后端） / Playwright（E2E 测试）

---

## 二、为什么选择 Claude Code

Claude Code 是 Anthropic 的官方 CLI 工具，可以直接在你的代码仓库中工作。它的核心能力：

1. **理解自然语言指令**——你说"写一个登录页面"，它会帮你创建文件、写代码、安装依赖
2. **操作文件系统**——读取、编辑、创建文件，运行终端命令
3. **并行执行任务**——多个独立操作可以同时发起
4. **自动处理报错**——遇到 TypeScript 错误会自动修复
5. **Git 操作**——提交、推送代码

---

## 三、从零开始构建流程

### 第一步：初始化项目骨架

项目使用 monorepo 结构（`apps/api` + `apps/web`）。初始化时依次：

1. 创建 `apps/api/` 并安装 `fastify`、`better-sqlite3`、`prisma`
2. 创建 `apps/web/` 并安装 `react`、`react-router`、`vite`、`tailwindcss`
3. 配置 TypeScript 编译

> **提示**：不需要自己手写每个配置文件。告诉 Claude Code 你要什么技术栈，它会生成对应的配置。

### 第二步：搭建后端

#### 1. 数据库设计

定义 `prisma/schema.prisma`，包含 Users、Translations、Decodings、Scenarios、Favorites、Drafts、Reports 等模型，然后运行 `npx prisma db push` 建表。

#### 2. 路由和 API

为每个模块创建一个路由文件：

```
apps/api/src/routes/
├── auth.routes.ts          # 登录/注册
├── users.routes.ts         # 用户信息
├── translations.routes.ts  # 发前优化
├── decodings.routes.ts     # 收后解码
├── scenarios.routes.ts     # 情境方案
├── favorites.routes.ts     # 收藏
├── drafts.routes.ts        # 草稿
├── reports.routes.ts       # 沟通报告
└── membership.routes.ts    # 会员中心
```

每个路由文件注册对应的 Fastify 路由，并调用 AI 服务（火山方舟 API）。

#### 3. AI 集成

核心思路：使用 OpenAI 兼容的 SDK，指向火山方舟的 API endpoint。

```typescript
// 伪代码示例
const response = await openai.chat.completions.create({
  model: process.env.ARK_MODEL,
  messages: [
    { role: 'system', content: '你是一个沟通优化助手...' },
    { role: 'user', content: `请优化这句话：${originalText}` },
  ],
});
```

> **注意**：API Key 放在 `.env` 文件中，**不要提交到仓库**。`.env.example` 中用占位符 `<your-api-key>` 代替。

### 第三步：搭建前端

#### 1. 页面结构

```
apps/web/src/pages/
├── HomePage.tsx            # 首页（功能入口 + 场景卡片 + 通知铃铛）
├── LoginPage.tsx           # 登录/注册
├── TranslatePage.tsx       # 发前优化 + 收后解码（核心功能页）
├── ScenariosPage.tsx       # 情境方案列表 + 筛选 + 搜索
├── ScenarioDetailPage.tsx  # 情境方案详情 + 收藏
├── ReportsPage.tsx         # 沟通报告 + 成长周报 + AI语料库
├── FavoritesPage.tsx       # 我的收藏
├── MembershipPage.tsx      # 会员中心
├── NotificationsPage.tsx   # 消息通知
└── ProfilePage.tsx         # 个人中心（统计卡片 + 退出登录）
```

#### 2. 状态管理

- **认证**：使用 Zustand 创建 `authStore`，登录时将 token 存入 localStorage
- **API 调用**：用 axios 封装，自动在请求头带上 `Authorization: Bearer ${token}`

#### 3. UI 设计原则

- **移动端优先**：使用 Tailwind CSS 的 H5 响应式布局
- **组件复用**：底部导航栏、页面头部等公共部分抽离为 `MainLayout`
- **设计稿对齐**：拿到设计图后，对照调整颜色、圆角、间距、字体大小

### 第四步：E2E 测试

使用 Playwright 编写 38 条测试用例，覆盖：

```
apps/web/e2e/yixin.spec.ts
├── 首页（6 条）
├── 登录（4 条）
├── 发前优化（6 条）
├── 收后解码（2 条）
├── 情境方案（5 条）
├── 个人中心（5 条）
├── 沟通报告（1 条）
├── 我的收藏（1 条）
├── 会员中心（1 条）
├── 消息通知（1 条）
├── API 接口（4 条）
└── 导航流程（2 条）
```

**关键技巧——Mock AI 响应**：

AI 调用耗时且结果不稳定，测试时用 `page.route()` 拦截请求并返回固定数据：

```typescript
await page.route('**/api/v1/translations', async (route) => {
  await route.fulfill({
    status: 200,
    body: JSON.stringify({
      code: 200,
      data: {
        id: 'test-id',
        optimized_versions: [/* 预设的优化结果 */],
      },
    }),
  });
});
```

这样 38 条测试可以在 3 分钟内全部通过。

### 第五步：迭代和调试

开发过程中会不断遇到问题，典型问题和解法：

| 问题 | 解法 |
|------|------|
| 前端启动时报缺少导出 | 检查 `api.ts` 是否缺少对应 export，补上即可 |
| Playwright 定位到多个元素 | 加 `.first()` 或用 `button:has-text(...)` 精确匹配 |
| 严格模式下 selector 冲突 | 避免用纯文本匹配，改用角色选择器 `getByRole` |
| SPA 导航跳转超时 | 用 `waitUntil: 'commit'` 而非默认的 `load` |
| AI 响应时间过长 | 测试时 mock，开发时直接用真实 API |

---

## 四、使用 Claude Code 的最佳实践

### 1. 先说清楚目标，再让 Claude Code 动手

❌ 不好的提问：
> "帮我写个登录功能"

✅ 好的提问：
> "用 React + React Router 写一个登录页面，包含手机号和密码输入框，调用 `authApi.login()` 登录，成功后跳转到首页，失败时显示错误提示。用 Tailwind CSS 做样式。"

### 2. 分步推进，不要试图一次搞定全部

先搭好项目结构 → 写后端 API → 写前端页面 → 写测试 → 对齐设计稿。每一步确认无误后再进入下一步。

### 3. 敏感信息单独处理

- API Key、JWT Secret 等放在 `.env`
- `.env` 加到 `.gitignore`
- `.env.example` 用占位符，不写真实值
- Claude Code 提交代码时提醒它不要提交 `.env`

### 4. 利用 Claude Code 的并行能力

可以同时让它做多个独立任务：
- "并行做三件事：读 HomePage 组件、读 TranslatePage 组件、读 ProfilePage 组件"
- "并行运行：创建 favorites 页面、创建 membership 页面、创建 notifications 页面"

### 5. 测试驱动开发

写完功能后立即让 Claude Code 写对应的 E2E 测试：
> "给这个功能写 Playwright 测试，用 mock 代替真实 AI 调用，确保测试稳定通过"

---

## 五、项目结构一览

```
yixin/
├── .gitignore                  # 排除 .env, reference/, 数据库等
├── apps/
│   ├── api/                    # Fastify 后端
│   │   ├── .env                # 本地配置（不提交）
│   │   ├── .env.example        # 配置模板（提交）
│   │   ├── src/
│   │   │   ├── main.ts         # 入口
│   │   │   ├── routes/         # 路由
│   │   │   ├── lib/            # AI 服务、数据库连接
│   │   │   └── plugins/        # 认证插件
│   │   └── prisma/             # 数据库 schema + 种子数据
│   └── web/                    # React 前端
│       ├── src/
│       │   ├── App.tsx         # 路由配置
│       │   ├── pages/          # 页面组件
│       │   ├── services/api.ts # API 调用
│       │   └── stores/         # Zustand 状态
│       └── e2e/                # Playwright E2E 测试
├── docs/                       # 需求文档、技术设计
└── reference/                  # 设计稿（不提交）
```

---

## 六、快速上手

```bash
# 克隆仓库
git clone git@github.com:qingxiang-/yixin.git
cd yixin

# 后端
cd apps/api
cp .env.example .env          # 填入你的 API Key
npm install
npx prisma db push             # 建表
npm run dev                    # 启动 API 服务 (http://localhost:3000)

# 前端（新终端）
cd apps/web
npm install
npm run dev                    # 启动 Web 服务 (http://localhost:5173)

# 测试
npx playwright test            # 运行 E2E 测试
```

---

## 七、总结

用 Claude Code 开发项目，核心心法：

1. **你是产品经理**——Claude Code 是执行者，你负责说清楚要什么
2. **你是架构师**——Claude Code 写代码，你负责审查和把关
3. **分步走，小步验证**——每次只做一个功能，确认没问题再推进
4. **测试先行**——功能写完立刻补测试，防止回归
5. **设计稿是验收标准**——对齐设计图时，逐项检查颜色、间距、交互细节

用这种方式，一个完整的全栈 AI 应用可以在几天内从零搭建完成，包括 38 条 E2E 测试全部通过。
