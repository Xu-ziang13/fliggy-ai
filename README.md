# 飞猪旅行 AI 助手

基于阿里百炼（DashScope）大模型的旅行 AI 对话助手，支持天气查询、餐厅推荐、景点介绍、汇率换算、行程规划、航班延误查询等功能。

## 功能特性

- **实时天气** — 查询任意城市/目的地当前天气
- **餐厅推荐** — 按城市和菜系筛选特色餐厅
- **景点推荐** — 热门景点打卡地及游览建议
- **汇率查询** — 出境旅行实时外汇参考
- **行程规划** — AI 生成多日个性化旅行计划
- **航班延误** — 查询航班实时状态（延误/取消/正常）
- **备选路线** — 航班异常时推荐高铁/改签等替代方案

## 技术栈

- **框架**：Next.js 16 App Router + TypeScript
- **UI**：shadcn/ui + Tailwind CSS v4
- **大模型**：阿里百炼 DashScope（qwen-plus），OpenAI 兼容接口
- **工具调用**：Two-round 模式（LLM 决策 → 执行工具 → 流式输出）
- **流式输出**：SSE（Server-Sent Events）

## 快速启动

### 1. 克隆项目

```bash
git clone <repo-url>
cd fliggy-ai
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

在项目根目录创建 `.env.local` 文件：

```env
DASHSCOPE_API_KEY=your_api_key_here
DASHSCOPE_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
DASHSCOPE_MODEL=qwen-plus
```

> 阿里百炼 API Key 申请：https://bailian.console.aliyun.com/

### 4. 启动开发服务器

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 即可使用。

## 使用示例

在对话框中直接输入问题，例如：

| 意图 | 示例输入 |
|------|---------|
| 查天气 | `三亚五月份天气怎么样？` |
| 找餐厅 | `推荐一下成都的火锅店` |
| 查景点 | `北京有哪些必去景点？` |
| 查汇率 | `出发去日本，帮我查一下汇率` |
| 规划行程 | `帮我规划成都5日游行程` |
| 查航班 | `查一下 CA1234 航班延误情况` |

## 项目结构

```
src/
├── app/
│   ├── api/chat/route.ts     # LLM 调用 + 工具执行逻辑
│   └── page.tsx              # 页面入口
├── components/
│   └── chat/
│       ├── ChatContainer.tsx # 对话状态管理
│       ├── ChatInput.tsx     # 输入框组件
│       └── MessageList.tsx   # 消息渲染（含 Markdown）
└── lib/
    └── tools/
        ├── travel.ts         # 天气 + 景点工具
        ├── restaurant.ts     # 餐厅推荐工具
        ├── itinerary.ts      # 汇率 + 行程规划工具
        └── flight.ts         # 航班延误 + 备选路线工具
```

## 构建部署

```bash
# 构建生产版本
npm run build

# 启动生产服务
npm start
```
