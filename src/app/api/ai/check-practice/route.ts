import { NextRequest, NextResponse } from "next/server";
import { AIService } from "@/lib/ai-service";

// Request body interface
interface CheckPracticeRequest {
  expression: string;
  userAnswer: string;
  exerciseType: "fill_blank" | "translation" | "context_usage";
  correctAnswer?: string;
  context?: string;
  sourceLanguage?: string;
  targetLanguage?: string;
  language?: string;
  userLevel?: string;
  motherTongue?: string;
  explanationLanguage?: string;
  provider?: "openai" | "deepseek" | "openrouter" | "zhipu";
}

// Response interface - returns Markdown content directly
interface CheckPracticeResponse {
  success: boolean;
  content?: string; // Markdown content
  error?: string;
}

// Helper function to get level description
function getLevelDescription(level: string, language: string): string {
  if (language === "Chinese") {
    const chineseLevels: { [key: string]: string } = {
      "1": "初级水平（HSK1-2）- 掌握基础词汇和简单句型",
      "2": "初中级水平（HSK3）- 能进行日常交流",
      "3": "中级水平（HSK4）- 能讨论较复杂话题",
      "4": "中高级水平（HSK5）- 能理解复杂文本",
      "5": "高级水平（HSK6）- 接近母语水平",
      "6": "精通水平 - 母语或接近母语水平"
    };
    return chineseLevels[level] || "中级水平";
  } else {
    const englishLevels: { [key: string]: string } = {
      "A1": "Beginner - Basic phrases and simple sentences",
      "A2": "Elementary - Simple conversations and familiar topics",
      "B1": "Intermediate - Can handle most everyday situations",
      "B2": "Upper-Intermediate - Can discuss complex topics",
      "C1": "Advanced - Can understand complex texts",
      "C2": "Proficient - Near-native level"
    };
    return englishLevels[level] || "Intermediate level";
  }
}

// Generate system prompt for check practice - returns Markdown format
function generateCheckPracticePrompt(
  expression: string,
  userAnswer: string,
  exerciseType: string,
  correctAnswer: string = "",
  context: string = "",
  sourceLanguage: string = "English",
  targetLanguage: string = "Chinese",
  language: string = "Chinese",
  userLevel: string = "2",
  motherTongue: string = "Chinese",
  explanationLanguage: string = "Mother Tongue"
): string {
  // Determine the explanation language
  let explainLang = "Chinese";
  if (explanationLanguage === "English") {
    explainLang = "English";
  } else if (explanationLanguage === "Chinese") {
    explainLang = "Chinese";
  } else if (explanationLanguage === "Mother Tongue") {
    explainLang = motherTongue;
  }

  // Get level description
  const levelDesc = getLevelDescription(userLevel, language);
  if (targetLanguage === "Chinese") {
    if (explainLang === "Chinese") {
      return `你是一位专业的${sourceLanguage}学习评估专家。请评估学生的练习答案并提供建设性反馈。

**练习信息：**
- 目标表达："${expression}"
- 练习类型：${exerciseType}
- 语境：${context || "一般用法"}
- 学生水平：${levelDesc}
- 学生答案："${userAnswer}"
- 参考答案："${correctAnswer || "未提供"}"

请根据学生的水平（${levelDesc}）评估答案并提供：
1. **正确性评估**：答案是否正确并给出分数（0-100）
2. **详细反馈**：学生做得好的地方和需要改进的地方
3. **学习建议**：其他可接受的答案、技巧和下一步学习建议

请用中文以下Markdown格式回复：

# 练习评估结果

## 📊 评估概览

**正确性**：${userAnswer ? "✅ 正确" : "❌ 需要改进"} | **得分**：[0-100分]

## 💬 详细反馈

### ✅ 做得好的地方
- [学生表现出色的方面1]
- [学生表现出色的方面2]
- [学生表现出色的方面3]

### 🔧 需要改进的地方
- [需要改进的方面1]
- [需要改进的方面2]
- [需要改进的方面3]

### 📝 详细解释
[对评估的详细说明，包括为什么这样评分，以及具体的语法、词汇、语境等方面的分析]

## 💡 学习建议

### 🔄 其他可接受的答案
- [替代答案1]
- [替代答案2]
- [替代答案3]

### 🎯 学习技巧
- [实用改进技巧1]
- [实用改进技巧2]
- [实用改进技巧3]

### 📚 下一步学习建议
- [推荐的下一步学习活动1]
- [推荐的下一步学习活动2]
- [推荐的下一步学习活动3]

**评估标准：**
- 语法准确性（25%）
- 词汇适当性（25%）
- 语境正确性（25%）
- 自然表达（25%）

请继续努力，你正在进步！`;
    } else {
      // English explanation for Chinese learning
      return `You are a professional ${sourceLanguage} learning assessment expert. Please evaluate the student's practice answer and provide constructive feedback.

**Exercise Information:**
- Target Expression: "${expression}"
- Exercise Type: ${exerciseType}
- Context: ${context || "General usage"}
- Student Level: ${levelDesc}
- Student's Answer: "${userAnswer}"
- Expected Answer: "${correctAnswer || "Not provided"}"

Please evaluate the student's answer based on their level (${levelDesc}) and provide:
1. **Correctness Assessment**: Whether the answer is correct and assign a score (0-100)
2. **Detailed Feedback**: What the student did well and what needs improvement
3. **Learning Suggestions**: Alternative answers, tips, and next learning steps

Please respond in English using the following Markdown format:

# Practice Assessment Results

## 📊 Assessment Overview

**Correctness**: ${userAnswer ? "✅ Correct" : "❌ Needs Improvement"} | **Score**: [0-100 points]

## 💬 Detailed Feedback

### ✅ What You Did Well
- [Positive aspect 1]
- [Positive aspect 2]
- [Positive aspect 3]

### 🔧 Areas for Improvement
- [Improvement area 1]
- [Improvement area 2]
- [Improvement area 3]

### 📝 Detailed Explanation
[Detailed explanation of the assessment, including why this score was given and specific analysis of grammar, vocabulary, context, etc.]

## 💡 Learning Suggestions

### 🔄 Alternative Acceptable Answers
- [Alternative answer 1]
- [Alternative answer 2]
- [Alternative answer 3]

### 🎯 Learning Tips
- [Practical improvement tip 1]
- [Practical improvement tip 2]
- [Practical improvement tip 3]

### 📚 Next Learning Steps
- [Recommended next learning activity 1]
- [Recommended next learning activity 2]
- [Recommended next learning activity 3]

**Assessment Criteria:**
- Grammar accuracy (25%)
- Vocabulary appropriateness (25%)
- Contextual correctness (25%)
- Natural expression (25%)

Keep up the great work - you're making progress!`;
    }
  } else {
    if (explainLang === "English") {
      return `You are an expert ${sourceLanguage} learning assessment specialist. Please evaluate the student's practice answer and provide constructive feedback.

**Exercise Information:**
- Target Expression: "${expression}"
- Exercise Type: ${exerciseType}
- Context: ${context || "General usage"}
- Student Level: ${levelDesc}
- Student's Answer: "${userAnswer}"
- Expected Answer: "${correctAnswer || "Not provided"}"

Please evaluate the student's answer based on their level (${levelDesc}) and provide:
1. **Correctness Assessment**: Whether the answer is correct and assign a score (0-100)
2. **Detailed Feedback**: What the student did well and what needs improvement
3. **Learning Suggestions**: Alternative answers, tips, and next learning steps

Please respond in English using the following Markdown format:

# Practice Assessment Results

## 📊 Assessment Overview

**Correctness**: ${userAnswer ? "✅ Correct" : "❌ Needs Improvement"} | **Score**: [0-100 points]

## 💬 Detailed Feedback

### ✅ What You Did Well
- [Positive aspect 1]
- [Positive aspect 2]
- [Positive aspect 3]

### 🔧 Areas for Improvement
- [Improvement area 1]
- [Improvement area 2]
- [Improvement area 3]

### 📝 Detailed Explanation
[Detailed explanation of the assessment, including why this score was given and specific analysis of grammar, vocabulary, context, etc.]

## 💡 Learning Suggestions

### 🔄 Alternative Acceptable Answers
- [Alternative answer 1]
- [Alternative answer 2]
- [Alternative answer 3]

### 🎯 Learning Tips
- [Practical improvement tip 1]
- [Practical improvement tip 2]
- [Practical improvement tip 3]

### 📚 Next Learning Steps
- [Recommended next learning activity 1]
- [Recommended next learning activity 2]
- [Recommended next learning activity 3]

**Assessment Criteria:**
- Grammar accuracy (25%)
- Vocabulary appropriateness (25%)
- Contextual correctness (25%)
- Natural expression (25%)

Keep up the great work - you're making progress!`;
    } else {
      // Chinese explanation for English learning
      return `你是一位专业的${sourceLanguage}学习评估专家。请评估学生的练习答案并提供建设性反馈。

**练习信息：**
- 目标表达："${expression}"
- 练习类型：${exerciseType}
- 语境：${context || "一般用法"}
- 学生水平：${levelDesc}
- 学生答案："${userAnswer}"
- 参考答案："${correctAnswer || "未提供"}"

请根据学生的水平（${levelDesc}）评估答案并提供：
1. **正确性评估**：答案是否正确并给出分数（0-100）
2. **详细反馈**：学生做得好的地方和需要改进的地方
3. **学习建议**：其他可接受的答案、技巧和下一步学习建议

请用中文以下Markdown格式回复：

# 练习评估结果

## 📊 评估概览

**正确性**：${userAnswer ? "✅ 正确" : "❌ 需要改进"} | **得分**：[0-100分]

## 💬 详细反馈

### ✅ 做得好的地方
- [学生表现出色的方面1]
- [学生表现出色的方面2]
- [学生表现出色的方面3]

### 🔧 需要改进的地方
- [需要改进的方面1]
- [需要改进的方面2]
- [需要改进的方面3]

### 📝 详细解释
[对评估的详细说明，包括为什么这样评分，以及具体的语法、词汇、语境等方面的分析]

## 💡 学习建议

### 🔄 其他可接受的答案
- [替代答案1]
- [替代答案2]
- [替代答案3]

### 🎯 学习技巧
- [实用改进技巧1]
- [实用改进技巧2]
- [实用改进技巧3]

### 📚 下一步学习建议
- [推荐的下一步学习活动1]
- [推荐的下一步学习活动2]
- [推荐的下一步学习活动3]

**评估标准：**
- 语法准确性（25%）
- 词汇适当性（25%）
- 语境正确性（25%）
- 自然表达（25%）

请继续努力，你正在进步！`;
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body: CheckPracticeRequest = await request.json();

    // Validate required fields
    if (!body.expression || body.expression.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Expression is required" },
        { status: 400 }
      );
    }

    if (!body.userAnswer || body.userAnswer.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "User answer is required" },
        { status: 400 }
      );
    }

    // Validate exercise type
    const validTypes = ["fill_blank", "translation", "context_usage"];
    if (!validTypes.includes(body.exerciseType)) {
      return NextResponse.json(
        { success: false, error: "Invalid exercise type" },
        { status: 400 }
      );
    }

    // Validate answer length (max 1000 characters)
    if (body.userAnswer.length > 1000) {
      return NextResponse.json(
        {
          success: false,
          error: "Answer too long. Maximum 1000 characters allowed.",
        },
        { status: 400 }
      );
    }

    // Create AI service instance
    const aiService = new AIService(body.provider);

    // Generate prompt
    const systemPrompt = generateCheckPracticePrompt(
      body.expression,
      body.userAnswer,
      body.exerciseType,
      body.correctAnswer,
      body.context,
      body.sourceLanguage || "English",
      body.targetLanguage || "Chinese",
      body.language || "Chinese",
      body.userLevel || "2",
      body.motherTongue || "Chinese",
      body.explanationLanguage || "Mother Tongue"
    );

    // Call AI service
    const response = await aiService.generateText(
      [
        {
          role: "system",
          content:
            "You are an expert language teacher and assessor. Always respond in the exact Markdown format specified in the prompt. Provide constructive, encouraging, and specific feedback.",
        },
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

    // Return successful response with Markdown content
    const result: CheckPracticeResponse = {
      success: true,
      content: response,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("Check Practice API Error:", error);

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
