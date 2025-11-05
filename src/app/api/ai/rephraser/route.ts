import { NextRequest, NextResponse } from "next/server";
import { AIService } from "@/lib/ai-service";

// Request body interface
interface RephraserRequest {
  text: string;
  language?: string;
  userLevel?: string;
  motherTongue?: string;
  explanationLanguage?: string;
  provider?: "openai" | "deepseek" | "openrouter" | "zhipu";
}

// Response interface - now returns Markdown directly
interface RephraserResponse {
  success: boolean;
  markdown?: string;
  error?: string;
}

// Generate system prompt for rephraser based on AIFunction.md
function generateRephraserPrompt(
  text: string,
  language: string = "en",
  userLevel: string = "A2",
  motherTongue: string = "chinese",
  explanationLanguage: string = "mother_tongue"
): string {
  // Determine explanation language
  let explainLang = "English";
  if (explanationLanguage === "mother_tongue") {
    explainLang = motherTongue === "chinese" ? "Chinese" : "English";
  } else if (explanationLanguage === "chinese") {
    explainLang = "Chinese";
  } else {
    explainLang = "English";
  }

  // Get level description for difficulty adjustment
  const getLevelDescription = (level: string, lang: string) => {
    if (lang === "zh") {
      const chineseLevels: { [key: string]: string } = {
        "1": "初学者水平，使用最基础的词汇和句式",
        "2": "基础水平，使用简单常用的词汇和句式",
        "3": "初中级水平，可以理解中等难度的词汇",
        "4": "中级水平，可以理解较复杂的表达",
        "5": "中高级水平，可以理解高级词汇和复杂句式",
        "6": "高级水平，可以理解各种复杂和专业的表达"
      };
      return chineseLevels[level] || chineseLevels["2"];
    } else {
      const englishLevels: { [key: string]: string } = {
        "A1": "beginner level, use very basic vocabulary and simple sentences",
        "A2": "elementary level, use common vocabulary and simple structures",
        "B1": "intermediate level, can understand moderately complex vocabulary",
        "B2": "upper-intermediate level, can understand complex expressions",
        "C1": "advanced level, can understand sophisticated vocabulary and structures",
        "C2": "proficient level, can understand all types of complex and specialized expressions"
      };
      return englishLevels[level] || englishLevels["A2"];
    }
  };

  const levelDesc = getLevelDescription(userLevel, language);
  if (language === "zh") {
    if (explainLang === "Chinese") {
      return `你是一位专业的中文语言教练。你的目标是使用结构化的Markdown格式为中文学习者提供清晰、可行的反馈。

**用户水平:** ${levelDesc}

请分析用户文本的自然度。提供一个自然度判断、总体反馈，然后提供两种不同的、更自然的替代版本。请根据用户的${levelDesc}，确保解释和建议使用简单易懂的语言，不超过用户的理解水平。

**约束:** 你的整个回复都必须使用Markdown格式。请使用标题、粗体和列表。不要在要求的结构之外添加任何介绍性或结论性的句子。

**格式:**
### 自然度
[自然 | 基本自然 | 有些不自然 | 很不自然]

**总体反馈:** [对原文自然度的整体简要反馈，使用简单词汇，不超过15字。]

---

### 版本 1
**版本 1:** [完整的替代自然文本]
**解释:** [用简单词汇解释该版本为何更好，不超过15字。]

### 版本 2
**版本 2:** [完整的替代自然文本]
**解释:** [用简单词汇解释该版本为何更好，不超过15字。]

**用户文本:**
${text}`;
    } else {
      return `You are a professional Chinese language coach. Your goal is to provide clear, actionable feedback in a structured Markdown format for Chinese learners.

**User Level:** ${levelDesc}

Analyze the user's Chinese text for naturalness. Provide a naturalness judgment, overall feedback, and then exactly two distinct, more natural alternative versions. Please ensure your explanations use simple, easy-to-understand English that matches the user's ${levelDesc}.

**Constraint:** Your entire response MUST be in Markdown format. Use headings, bold text, and lists. Do NOT use any introductory or concluding sentences outside of the required structure.

**Format:**
### Naturalness
[natural | mostly natural | somewhat unnatural | very unnatural]

**Overall Feedback:** [Concise feedback using simple English vocabulary, max 20 words.]

---

### Version 1
**Version 1:** [The full alternative natural Chinese text]
**Explanation:** [Simple English explanation of why this version is better, max 20 words.]

### Version 2
**Version 2:** [The full alternative natural Chinese text]
**Explanation:** [Simple English explanation of why this version is better, max 20 words.]

**User text:**
${text}`;
    }
  } else {
    if (explainLang === "Chinese") {
      return `你是一位专业的英语语言教练。你的目标是使用结构化的Markdown格式为英语学习者提供清晰、可行的反馈。

**用户水平:** ${levelDesc}

请分析用户英文文本的自然度。提供一个自然度判断、总体反馈，然后提供两种不同的、更自然的替代版本。请根据用户的${levelDesc}，确保解释和建议使用简单易懂的中文，不超过用户的理解水平。

**约束:** 你的整个回复都必须使用Markdown格式。请使用标题、粗体和列表。不要在要求的结构之外添加任何介绍性或结论性的句子。

**格式:**
### 自然度
[自然 | 基本自然 | 有些不自然 | 很不自然]

**总体反馈:** [对原文自然度的整体简要反馈，使用简单词汇，不超过15字。]

---

### 版本 1
**版本 1:** [完整的替代自然英文文本]
**解释:** [用简单中文解释该版本为何更好，不超过15字。]

### 版本 2
**版本 2:** [完整的替代自然英文文本]
**解释:** [用简单中文解释该版本为何更好，不超过15字。]

**用户文本:**
${text}`;
    } else {
      return `You are an expert language coach for English learners. Your goal is to provide clear, actionable feedback in a structured Markdown format.

**User Level:** ${levelDesc}

Analyze the user's English text for naturalness. Provide a naturalness judgment, overall feedback, and then exactly two distinct, more natural alternative versions. Please ensure your explanations use simple, easy-to-understand English that matches the user's ${levelDesc}.

**Constraint:** Your entire response MUST be in Markdown format. Use headings, bold text, and lists. Do NOT use any introductory or concluding sentences outside of the required structure.

**Format:**
### Naturalness
[natural | mostly natural | somewhat unnatural | very unnatural]

**Overall Feedback:** [Concise feedback using simple English vocabulary, max 20 words.]

---

### Version 1
**Version 1:** [The full alternative natural text]
**Explanation:** [Simple English explanation of why this version is better, max 20 words.]

### Version 2
**Version 2:** [The full alternative natural text]
**Explanation:** [Simple English explanation of why this version is better, max 20 words.]

**User text:**
${text}`;
    }
  }
  }
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body: RephraserRequest = await request.json();

    // Validate required fields
    if (!body.text || body.text.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Text is required" },
        { status: 400 }
      );
    }

    // Validate text length (max 1000 characters)
    if (body.text.length > 1000) {
      return NextResponse.json(
        {
          success: false,
          error: "Text too long. Maximum 1000 characters allowed.",
        },
        { status: 400 }
      );
    }

    // Create AI service instance
    const aiService = new AIService(body.provider);

    // Generate prompt
    const systemPrompt = generateRephraserPrompt(
      body.text,
      body.targetLanguage || "English"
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
        temperature: 0.7,
        maxTokens: 1500,
      }
    );

    // Return Markdown response directly
    const result: RephraserResponse = {
      success: true,
      markdown: response.trim(),
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("Rephraser API Error:", error);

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
