import { NextRequest, NextResponse } from "next/server";
import { AIService } from "@/lib/ai-service";

// Request body interface
interface TeachExpressionRequest {
  expression: string;
  sourceLanguage?: string;
  targetLanguage?: string;
  provider?: "openai" | "deepseek" | "openrouter" | "zhipu";
}

// Response interface - returns Markdown content directly
interface TeachExpressionResponse {
  success: boolean;
  content?: string; // Markdown content
  error?: string;
}

// Generate system prompt for teach expression - returns Markdown format
function generateTeachExpressionPrompt(
  expression: string,
  sourceLanguage: string = "English",
  targetLanguage: string = "Chinese"
): string {
  if (targetLanguage === "Chinese") {
    return `你是一位专业的${sourceLanguage}表达教学专家。请为给定的表达提供全面的教学材料。

请分析以下${sourceLanguage}表达并提供：
1. **含义分析**：字面意思和语境含义
2. **使用场景**：3-4个常用的语境
3. **使用提示**：实用的注意事项和技巧
4. **练习题**：3-4个练习题帮助学习者掌握这个表达

要教学的表达："${expression}"

请用以下Markdown格式回复：

# 表达教学：${expression}

## 📖 含义分析

### 字面意思
[直译含义]

### 语境含义
[语境中的实际含义和用法说明]

## 🎯 使用场景

### 场景1：[场景描述]
- **例句**：[${sourceLanguage}例句]
- **翻译**：[中文翻译]

### 场景2：[场景描述]
- **例句**：[${sourceLanguage}例句]
- **翻译**：[中文翻译]

### 场景3：[场景描述]
- **例句**：[${sourceLanguage}例句]
- **翻译**：[中文翻译]

## 💡 使用提示

### ✅ 应该这样做
- [使用建议1]
- [使用建议2]
- [使用建议3]

### ❌ 避免这样做
- [避免事项1]
- [避免事项2]
- [避免事项3]

### 🔥 实用技巧
- [技巧1]
- [技巧2]
- [技巧3]

## 📝 练习题

### 练习1：填空题
**题目**：[带空格的练习句子]
**答案**：[正确答案]

### 练习2：翻译题
**题目**：[需要翻译的句子]
**答案**：[正确翻译]

### 练习3：语境运用
**题目**：[语境运用题目]
**答案**：[合适的使用示例]

请提供实用、可操作的学习材料。`;
  } else {
    return `You are an expert ${sourceLanguage} expression teacher. Please provide comprehensive teaching materials for the given expression.

Please analyze the following ${sourceLanguage} expression and provide:
1. **Meaning Analysis**: Both literal and contextual meanings
2. **Usage Scenarios**: 3-4 different contexts where this expression is commonly used
3. **Practice Hints**: Practical dos, don'ts, and tips for using this expression
4. **Practice Exercises**: 3-4 exercises to help learners practice this expression

Expression to teach: "${expression}"

Please respond in the following Markdown format:

# Expression Teaching: ${expression}

## 📖 Meaning Analysis

### Literal Meaning
[Direct/literal translation]

### Contextual Meaning
[Contextual meaning and usage explanation]

## 🎯 Usage Scenarios

### Scenario 1: [Context description]
- **Example**: [${sourceLanguage} example sentence]
- **Translation**: [Translation in ${targetLanguage}]

### Scenario 2: [Context description]
- **Example**: [${sourceLanguage} example sentence]
- **Translation**: [Translation in ${targetLanguage}]

### Scenario 3: [Context description]
- **Example**: [${sourceLanguage} example sentence]
- **Translation**: [Translation in ${targetLanguage}]

## 💡 Practice Hints

### ✅ Do's
- [Usage recommendation 1]
- [Usage recommendation 2]
- [Usage recommendation 3]

### ❌ Don'ts
- [What to avoid 1]
- [What to avoid 2]
- [What to avoid 3]

### 🔥 Tips
- [Helpful tip 1]
- [Helpful tip 2]
- [Helpful tip 3]

## 📝 Practice Exercises

### Exercise 1: Fill in the Blank
**Question**: [Exercise sentence with blank]
**Answer**: [Correct answer]

### Exercise 2: Translation
**Question**: [Sentence to translate]
**Answer**: [Correct translation]

### Exercise 3: Context Usage
**Question**: [Context-based usage question]
**Answer**: [Appropriate usage example]

Provide practical, actionable learning materials.`;
  }
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body: TeachExpressionRequest = await request.json();

    // Validate required fields
    if (!body.expression || body.expression.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Expression is required" },
        { status: 400 }
      );
    }

    // Validate expression length (max 200 characters)
    if (body.expression.length > 200) {
      return NextResponse.json(
        {
          success: false,
          error: "Expression too long. Maximum 200 characters allowed.",
        },
        { status: 400 }
      );
    }

    // Create AI service instance
    const aiService = new AIService(body.provider);

    // Generate prompt
    const systemPrompt = generateTeachExpressionPrompt(
      body.expression,
      body.sourceLanguage || "English",
      body.targetLanguage || "Chinese"
    );

    // Call AI service
    const response = await aiService.generateText(
      [
        {
          role: "system",
          content:
            "You are an expert language teacher. Always respond in the exact Markdown format specified in the prompt. Provide comprehensive and practical teaching materials.",
        },
        {
          role: "user",
          content: systemPrompt,
        },
      ],
      {
        temperature: 0.7,
        maxTokens: 2500,
      }
    );

    // Return successful response with Markdown content
    const result: TeachExpressionResponse = {
      success: true,
      content: response,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("Teach Expression API Error:", error);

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
