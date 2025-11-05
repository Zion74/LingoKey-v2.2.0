import OpenAI from "openai";

// AI Provider types
export type AIProvider = "openai" | "deepseek" | "openrouter" | "zhipu";

// AI Service Configuration
export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  baseURL: string;
  model: string;
}

// OpenRouter free models in priority order
const OPENROUTER_FREE_MODELS = [
  "x-ai/grok-4-fast:free",
  "deepseek/deepseek-chat-v3.1:free",
  "z-ai/glm-4.5-air:free",
  "moonshotai/kimi-k2:free",
];

// Provider priority configuration
const PROVIDER_PRIORITY: AIProvider[] = [
  "deepseek",
  "openrouter",
  "zhipu",
  "openai",
];

// Get AI configuration based on provider and model
export function getAIConfig(provider?: AIProvider, model?: string): AIConfig {
  const selectedProvider = provider || "deepseek";

  const configs: Record<AIProvider, AIConfig> = {
    openai: {
      provider: "openai",
      apiKey: process.env.OPENAI_API_KEY || "",
      baseURL: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
      model: model || process.env.OPENAI_MODEL || "gpt-3.5-turbo",
    },
    deepseek: {
      provider: "deepseek",
      apiKey: process.env.DEEPSEEK_API_KEY || "",
      baseURL: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com/v1",
      model: model || process.env.DEEPSEEK_MODEL || "deepseek-chat",
    },
    openrouter: {
      provider: "openrouter",
      apiKey: process.env.OPENROUTER_API_KEY || "",
      baseURL:
        process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1",
      model: model || process.env.OPENROUTER_MODEL || OPENROUTER_FREE_MODELS[0],
    },
    zhipu: {
      provider: "zhipu",
      apiKey: process.env.ZHIPU_API_KEY || "",
      baseURL:
        process.env.ZHIPU_BASE_URL || "https://open.bigmodel.cn/api/paas/v4",
      model: model || process.env.ZHIPU_MODEL || "glm-4",
    },
  };

  return configs[selectedProvider];
}

// Get next available provider configuration
export function getNextAvailableConfig(): AIConfig | null {
  for (const provider of PROVIDER_PRIORITY) {
    const config = getAIConfig(provider);
    if (config.apiKey) {
      return config;
    }
  }
  return null;
}

// Get all OpenRouter configurations with free models
export function getOpenRouterConfigs(): AIConfig[] {
  const baseConfig = getAIConfig("openrouter");
  if (!baseConfig.apiKey) {
    return [];
  }

  return OPENROUTER_FREE_MODELS.map((model) => ({
    ...baseConfig,
    model,
  }));
}

// Create OpenAI client with specified configuration
export function createAIClient(provider?: AIProvider, model?: string): OpenAI {
  const config = getAIConfig(provider, model);

  if (!config.apiKey) {
    throw new Error(`API key not configured for provider: ${config.provider}`);
  }

  return new OpenAI({
    apiKey: config.apiKey,
    baseURL: config.baseURL,
  });
}

// AI Service class with cascading fallback logic
export class AIService {
  private currentConfig: AIConfig | null = null;
  private client: OpenAI | null = null;
  private preferredProvider?: AIProvider;
  private preferredModel?: string;

  constructor(provider?: AIProvider, model?: string) {
    this.preferredProvider = provider;
    this.preferredModel = model;
    this.initializeService();
  }

  private initializeService() {
    // If a preferred provider was provided and has a configured API key, use it first
    if (this.preferredProvider) {
      const config = getAIConfig(this.preferredProvider, this.preferredModel);
      if (config.apiKey) {
        this.currentConfig = config;
        this.client = new OpenAI({
          apiKey: config.apiKey,
          baseURL: config.baseURL,
        });
        return;
      }
    }

    // Otherwise, fall back to the next available provider in priority order
    this.currentConfig = getNextAvailableConfig();
    if (this.currentConfig) {
      this.client = new OpenAI({
        apiKey: this.currentConfig.apiKey,
        baseURL: this.currentConfig.baseURL,
      });
    }
  }

  // Generate text completion with cascading fallback
  async generateText(
    messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[],
    options?: {
      temperature?: number;
      maxTokens?: number;
      stream?: boolean;
    }
  ): Promise<string> {
    // If a preferred provider was specified, prioritize it first
    if (this.preferredProvider) {
      if (this.preferredProvider === "openrouter") {
        const preferredOpenRouter = await this.tryOpenRouterModels(
          messages,
          options
        );
        if (preferredOpenRouter) return preferredOpenRouter;
      } else {
        const preferred = await this.tryProvider(
          this.preferredProvider,
          messages,
          options
        );
        if (preferred) return preferred;
      }
    }

    // Try DeepSeek first (unless already tried as preferred)
    if (this.preferredProvider !== "deepseek") {
      const result = await this.tryProvider("deepseek", messages, options);
      if (result) return result;
    }

    // Try OpenRouter with free models (unless already tried as preferred)
    if (this.preferredProvider !== "openrouter") {
      const openRouterResult = await this.tryOpenRouterModels(messages, options);
      if (openRouterResult) return openRouterResult;
    }

    // Try Zhipu AI (unless already tried as preferred)
    if (this.preferredProvider !== "zhipu") {
      const zhipuResult = await this.tryProvider("zhipu", messages, options);
      if (zhipuResult) return zhipuResult;
    }

    // Finally try OpenAI (unless already tried as preferred)
    if (this.preferredProvider !== "openai") {
      const openaiResult = await this.tryProvider("openai", messages, options);
      if (openaiResult) return openaiResult;
    }

    throw new Error(
      "All AI providers failed. Please check your API configurations."
    );
  }

  private async tryProvider(
    provider: AIProvider,
    messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[],
    options?: { temperature?: number; maxTokens?: number; stream?: boolean }
  ): Promise<string | null> {
    try {
      const config = getAIConfig(provider);
      if (!config.apiKey) {
        console.log(`Skipping ${provider}: No API key configured`);
        return null;
      }

      const client = new OpenAI({
        apiKey: config.apiKey,
        baseURL: config.baseURL,
      });

      console.log(`Trying ${provider} with model: ${config.model}`);

      const completion = (await client.chat.completions.create({
        model: config.model,
        messages,
        temperature: options?.temperature || 0.7,
        max_tokens: options?.maxTokens || 2000,
        stream: options?.stream || false,
      })) as OpenAI.Chat.Completions.ChatCompletion;

      const result = completion.choices[0]?.message?.content || "";
      if (result) {
        console.log(`Successfully used ${provider}`);
        this.currentConfig = config;
        return result;
      }

      return null;
    } catch (error) {
      console.error(
        `${provider} failed:`,
        error instanceof Error ? error.message : error
      );
      return null;
    }
  }

  private async tryOpenRouterModels(
    messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[],
    options?: { temperature?: number; maxTokens?: number; stream?: boolean }
  ): Promise<string | null> {
    const openRouterConfigs = getOpenRouterConfigs();

    for (const config of openRouterConfigs) {
      try {
        const client = new OpenAI({
          apiKey: config.apiKey,
          baseURL: config.baseURL,
        });

        console.log(`Trying OpenRouter with model: ${config.model}`);

        const completion = (await client.chat.completions.create({
          model: config.model,
          messages,
          temperature: options?.temperature || 0.7,
          max_tokens: options?.maxTokens || 2000,
          stream: options?.stream || false,
        })) as OpenAI.Chat.Completions.ChatCompletion;

        const result = completion.choices[0]?.message?.content || "";
        if (result) {
          console.log(`Successfully used OpenRouter model: ${config.model}`);
          this.currentConfig = config;
          return result;
        }
      } catch (error) {
        console.error(
          `OpenRouter model ${config.model} failed:`,
          error instanceof Error ? error.message : error
        );
        continue;
      }
    }

    return null;
  }

  // Get current provider info
  getProviderInfo() {
    return {
      provider: this.currentConfig?.provider || "none",
      model: this.currentConfig?.model || "none",
      hasApiKey: !!this.currentConfig?.apiKey,
    };
  }
}

// Default AI service instance
export const aiService = new AIService();

// Helper function to validate AI configuration
export function validateAIConfig(provider?: AIProvider): {
  isValid: boolean;
  error?: string;
} {
  try {
    const config = getAIConfig(provider);

    if (!config.apiKey) {
      return {
        isValid: false,
        error: `API key not configured for provider: ${config.provider}`,
      };
    }

    return { isValid: true };
  } catch (error) {
    return {
      isValid: false,
      error:
        error instanceof Error ? error.message : "Unknown configuration error",
    };
  }
}

// Helper function to get available providers in priority order
export function getAvailableProviders(): {
  provider: AIProvider;
  hasApiKey: boolean;
  priority: number;
}[] {
  return PROVIDER_PRIORITY.map((provider, index) => {
    const config = getAIConfig(provider);
    return {
      provider,
      hasApiKey: !!config.apiKey,
      priority: index + 1,
    };
  });
}

// Helper function to get provider status summary
export function getProviderStatusSummary(): {
  available: AIProvider[];
  unavailable: AIProvider[];
  openRouterModels: string[];
} {
  const available: AIProvider[] = [];
  const unavailable: AIProvider[] = [];

  for (const provider of PROVIDER_PRIORITY) {
    const config = getAIConfig(provider);
    if (config.apiKey) {
      available.push(provider);
    } else {
      unavailable.push(provider);
    }
  }

  return {
    available,
    unavailable,
    openRouterModels: available.includes("openrouter")
      ? OPENROUTER_FREE_MODELS
      : [],
  };
}
