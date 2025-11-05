# LingoKey — AI 语言学习平台

面向学习者的 AI 学习工具集，提供「自然改写」「母语式讲解」「表达习得」三大功能，结合用户的目标语言、水平、母语与解释语言偏好，输出简洁易懂的 Markdown 内容。

![preview](preview.png)

## 主要特性

- 三大 AI 功能：Natural Rephraser、Native Explainer、Expression Learner。
- 个性化学习：
  - 第一排选项：`Target Language`、`Your Level`（英文 A1–C2 / 中文 1–6）、`Mother Tongue`、`Explanation Language`（母语/中文/English）。
  - 记忆用户偏好；默认值联动（中文默认 2 级、英文默认 A2、解释语言默认母语）。
- 输出稳定：严格遵循 `AIFunction.md`，后端统一返回 Markdown，前端直接渲染，避免 JSON 解析不稳定。
- 多模型级联：DeepSeek 优先；OpenRouter 指定免费模型作为备选（`x-ai/grok-4-fast:free`、`deepseek/deepseek-chat-v3.1:free`、`z-ai/glm-4.5-air:free`、`moonshotai/kimi-k2:free`）；Zhipu / OpenAI 兜底。

## 技术栈

- 前端：Next.js（App Router）、TypeScript、TailwindCSS、Markdown 渲染。
- 后端：API 路由（`src/app/api/ai/*`），统一服务封装（`src/lib/ai-service.ts`）。
- 其他：NextAuth、Stripe、Vercel 部署、`.env` 配置管理。

## 快速开始

1. 安装依赖

```bash
pnpm install
```

2. 配置环境变量（请参考 `.env.example`）

建议设置以下关键项：

```env
# DeepSeek
DEEPSEEK_API_KEY="..."
DEEPSEEK_BASE_URL="https://api.deepseek.com"

# OpenRouter（免费模型）
OPENROUTER_API_KEY="..."
OPENROUTER_BASE_URL="https://openrouter.ai/api/v1"
OPENROUTER_MODEL="x-ai/grok-4-fast:free,deepseek/deepseek-chat-v3.1:free,z-ai/glm-4.5-air:free,moonshotai/kimi-k2:free"

# Zhipu
ZHIPUAI_API_KEY="..."
ZHIPUAI_BASE_URL="https://open.bigmodel.cn/api/paas/v4"

# OpenAI（兜底可选）
OPENAI_API_KEY="..."
OPENAI_BASE_URL="https://api.openai.com/v1"
```

3. 本地运行

```bash
pnpm dev
```

## API 概览

- 改写：`POST /api/ai/rephraser`（请求体示例：`{ text: string, provider?: "openai" | "deepseek" | "openrouter" | "zhipu" }`）
- 讲解：`POST /api/ai/explainer`
- 表达：`POST /api/ai/expression`

所有接口统一返回 `markdown` 字段，前端直接渲染。

## 部署

- 推荐使用 Vercel 部署，部署前请通过环境变量面板配置上述密钥与基础 URL。

## 许可

- 本项目基于模板构建，详情参见 [LICENSE](LICENSE)。
