import { NextRequest, NextResponse } from "next/server";
import { AIService } from "@/lib/ai-service";

// Request body interface
interface ExplainerRequest {
  text: string;
  language: string;
  userLevel: string;
  motherTongue: string;
  explanationLanguage: string;
  provider?: "openai" | "deepseek" | "openrouter" | "zhipu";
}

// Response interface - now returns Markdown directly
interface ExplainerResponse {
  success: boolean;
  markdown?: string;
  error?: string;
}

// Helper function to get level description
function getLevelDescription(level: string, language: string): string {
  if (language === "zh") {
    const levels: { [key: string]: string } = {
      "1": "初级水平（HSK1-2）",
      "2": "初中级水平（HSK3-4）",
      "3": "中级水平（HSK5）",
      "4": "中高级水平（HSK6）",
      "5": "高级水平（接近母语）",
      "6": "母语水平"
    };
    return levels[level] || "初中级水平（HSK3-4）";
  } else {
    const levels: { [key: string]: string } = {
      "A1": "Beginner level (A1)",
      "A2": "Elementary level (A2)",
      "B1": "Intermediate level (B1)",
      "B2": "Upper-intermediate level (B2)",
      "C1": "Advanced level (C1)",
      "C2": "Proficiency level (C2)"
    };
    return levels[level] || "Elementary level (A2)";
  }
}

// Generate system prompt for explainer based on AIFunction.md
function generateExplainerPrompt(
  text: string,
  language: string,
  userLevel: string,
  motherTongue: string,
  explanationLanguage: string
): string {
  const explainLang = explanationLanguage === "Mother Tongue" ? motherTongue : explanationLanguage;
  const levelDesc = getLevelDescription(userLevel, language);
  if (language === "zh") {
    if (explainLang === "Chinese") {
      return `你是一位专业的中文词典专家和语言导师。你的目标是提供清晰、易懂的中文词语或短语解释，使用Markdown格式。

**用户水平:** ${levelDesc}

请提供一个解释、3个同义词、3个反义词和2个例句。请根据用户的${levelDesc}，确保解释使用简单易懂的中文，不超过用户的理解水平。如果某个反义词不常见或不相关，请写"不适用"。

**约束:** 你的整个回复都必须使用Markdown格式。不要在要求的结构之外添加任何介绍性或结论性的句子。

**格式:**
### 解释
[用简单中文词汇详细解释含义和用法]

**同义词:** [同义词 1], [同义词 2], [同义词 3]

**反义词:** [反义词 1], [反义词 2], [反义词 3 或 不适用]

**例句:**
1. [简单易懂的例句 1]
2. [简单易懂的例句 2]

**单词/短语:**
${text}`;
    } else {
      return `You are a professional Chinese dictionary expert and language tutor. Your goal is to provide clear, easy-to-understand explanations of Chinese words or phrases, formatted in Markdown.

**User Level:** ${levelDesc}

Provide an explanation, exactly 3 synonyms, exactly 3 antonyms, and exactly 2 example sentences. Please ensure your explanations use simple, easy-to-understand English that matches the user's ${levelDesc}. If an antonym is not common or relevant, state 'N/A'.

**Constraint:** Your entire response MUST be in Markdown format. Do NOT use any introductory or concluding sentences outside of the required structure.

**Format:**
### Explanation
[Detailed explanation using simple English vocabulary]

**Synonyms:** [Synonym 1], [Synonym 2], [Synonym 3]

**Antonyms:** [Antonym 1], [Antonym 2], [Antonym 3 or N/A]

**Examples:**
1. [Simple example sentence 1]
2. [Simple example sentence 2]

**Word/Phrase:**
${text}`;
    }
  } else {
    if (explainLang === "Chinese") {
      return `你是一位专业的英语词典专家和语言导师。你的目标是提供清晰、易懂的英语词语或短语解释，使用Markdown格式。

**用户水平:** ${levelDesc}

请提供一个解释、3个同义词、3个反义词和2个例句。请根据用户的${levelDesc}，确保解释使用简单易懂的中文，不超过用户的理解水平。如果某个反义词不常见或不相关，请写"不适用"。

**约束:** 你的整个回复都必须使用Markdown格式。不要在要求的结构之外添加任何介绍性或结论性的句子。

**格式:**
### 解释
[用简单中文词汇详细解释含义和用法]

**同义词:** [同义词 1], [同义词 2], [同义词 3]

**反义词:** [反义词 1], [反义词 2], [反义词 3 或 不适用]

**例句:**
1. [简单易懂的例句 1]
2. [简单易懂的例句 2]

**单词/短语:**
${text}`;
    } else {
      return `You are an expert lexicographer and a language tutor. Your goal is to provide a clear, easy-to-understand explanation of an English word or phrase, formatted in Markdown.

**User Level:** ${levelDesc}

Provide an explanation, exactly 3 synonyms, exactly 3 antonyms, and exactly 2 example sentences. Please ensure your explanations use simple, easy-to-understand English that matches the user's ${levelDesc}. If an antonym is not common or relevant, state 'N/A'.

**Constraint:** Your entire response MUST be in Markdown format. Do NOT use any introductory or concluding sentences outside of the required structure.

**Format:**
### Explanation
[Detailed explanation using simple English vocabulary]

**Synonyms:** [Synonym 1], [Synonym 2], [Synonym 3]

**Antonyms:** [Antonym 1], [Antonym 2], [Antonym 3 or N/A]

**Examples:**
1. [Simple example sentence 1]
2. [Simple example sentence 2]

**Word/Phrase:**
${text}`;
    }
  }
  }
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body: ExplainerRequest = await request.json();

    // Validate required fields
    if (!body.text || body.text.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Text is required" },
        { status: 400 }
      );
    }

    // Validate text length (max 500 characters for single expressions)
    if (body.text.length > 500) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Text too long. Maximum 500 characters allowed for explanation.",
        },
        { status: 400 }
      );
    }

    // Create AI service instance
    const aiService = new AIService(body.provider);

    // Generate prompt
    const systemPrompt = generateExplainerPrompt(
      body.text,
      body.language,
      body.userLevel,
      body.motherTongue,
      body.explanationLanguage
    );

    // Call AI service
    const response = await aiService.generateText(
      [
        {
          role: "user",
          content: systemPrompt,
        },
      ],
      {
        temperature: 0.6,
        maxTokens: 2000,
      }
    );

    // Return Markdown response directly
    const result: ExplainerResponse = {
      success: true,
      markdown: response.trim(),
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("Explainer API Error:", error);

    // Handle specific AI service errors
    if (
      error instanceof Error &&
      error.message.includes("API key not configured")
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "AI service not configured. Please check your API keys.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// Handle OPTIONS request for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
