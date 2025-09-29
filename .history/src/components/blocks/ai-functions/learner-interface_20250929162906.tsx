import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Clipboard, X } from "lucide-react";
import { AIFunctionConfig } from "@/types/blocks/ai-functions";

interface LearnerInterfaceProps {
  language: string;
  config?: AIFunctionConfig;
  disabled?: boolean;
}

export function LearnerInterface({
  language,
  config,
  disabled = false,
}: LearnerInterfaceProps) {
  const [inputText, setInputText] = useState("");
  const [userSentence, setUserSentence] = useState("");
  const [teachingResult, setTeachingResult] = useState<string | null>(null);
  const [checkResult, setCheckResult] = useState<string | null>(null);
  const [isTeaching, setIsTeaching] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  const currentExample =
    config?.examples?.[language as keyof typeof config.examples];
  const placeholder = config?.placeholder || "Enter text to learn...";

  if (!currentExample) {
    return (
      <div className="flex items-center justify-center h-[500px] text-muted-foreground">
        No example available for selected language
      </div>
    );
  }

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setInputText(text);
    } catch (err) {
      console.error("Failed to read clipboard contents: ", err);
    }
  };

  const handleClear = () => {
    setInputText("");
    setUserSentence("");
    setTeachingResult(null);
    setCheckResult(null);
  };

  const handleTeach = () => {
    setIsTeaching(true);
    setCheckResult(null);
    // 模拟API调用
    setTimeout(() => {
      const output =
        language === "chinese"
          ? `含义和语境：
"Piece of cake" 意思是某事非常容易完成。这是一个非正式的表达，常用于日常对话中。

真实场景：
1. 当别人问你能否处理一个简单任务时
2. 向朋友描述一场简单的考试
3. 安慰担心某个任务的人，告诉他们其实很简单

练习题：
请用"piece of cake"造一个句子，描述你觉得容易做的事情。`
          : `Meaning & Context:
"Break the ice" means to make people feel more relaxed in a social situation, especially at the beginning of a meeting or conversation.

Real-world scenarios:
1. Starting a business meeting with small talk
2. Introducing yourself to strangers at a networking event
3. Beginning a presentation with a light joke or story

Practice Prompt:
Create a sentence using "break the ice" to describe how you would start a conversation with someone new.`;

      setTeachingResult(output);
      setIsTeaching(false);
    }, 1500);
  };

  const handleCheck = () => {
    setIsChecking(true);
    // 模拟API调用
    setTimeout(() => {
      const feedback =
        language === "chinese"
          ? `反馈：
很好！你的句子语法正确，用法恰当。可以尝试添加更多具体细节来让句子更生动。

改进建议：
• 添加时间背景
• 描述具体情况
• 解释为什么觉得容易`
          : `Feedback:
Great job! Your sentence is grammatically correct and uses the expression appropriately. Consider adding more specific details to make it more vivid.

Improvement suggestions:
• Add time context
• Describe specific situation
• Explain why it was easy`;

      setCheckResult(feedback);
      setIsChecking(false);
    }, 1000);
  };

  return (
    <div className="flex h-[500px]">
      {/* Input Section */}
      <div className="flex-1 flex flex-col">
        <div
          className="relative border-b"
          style={{ height: teachingResult ? "50%" : "100%" }}
        >
          <Textarea
            value={inputText}
            onChange={
              disabled ? undefined : (e) => setInputText(e.target.value)
            }
            className="h-full resize-none border-0 rounded-none shadow-none focus-visible:ring-0 focus-visible:border-0 p-6 pb-20 relative z-0"
            disabled={disabled}
          />
          {!inputText && (
            <div className="absolute top-6 left-6 text-muted-foreground pointer-events-none">
              {currentExample.input}
            </div>
          )}
          <div className="absolute bottom-4 left-6 flex gap-2">
            <Button
              onClick={handlePaste}
              variant="outline"
              size="sm"
              disabled={disabled}
            >
              <Clipboard className="w-4 h-4 mr-1" />
              Paste
            </Button>
            <Button
              onClick={handleClear}
              variant="outline"
              size="sm"
              disabled={disabled}
            >
              <X className="w-4 h-4 mr-1" />
              Clear
            </Button>
          </div>
          <Button
            onClick={handleTeach}
            className="absolute bottom-4 right-6"
            disabled={disabled || !inputText || isTeaching}
            style={{ backgroundColor: "oklch(0.596 0.145 163.225)" }}
          >
            {isTeaching ? "Teaching..." : "Teach Me!"}
          </Button>
        </div>

        {teachingResult && (
          <div className="relative" style={{ height: "50%" }}>
            <Textarea
              value={userSentence}
              onChange={
                disabled ? undefined : (e) => setUserSentence(e.target.value)
              }
              className="h-full resize-none border-0 rounded-none shadow-none focus-visible:ring-0 focus-visible:border-0 p-6 pb-20 relative z-0"
              disabled={disabled}
            />
            <Button
              onClick={handleCheck}
              className="absolute bottom-4 right-6"
              disabled={disabled || !userSentence || isChecking}
              style={{ backgroundColor: "oklch(0.596 0.145 163.225)" }}
            >
              {isChecking ? "Checking..." : "Check My Sentence"}
            </Button>
          </div>
        )}
      </div>

      {/* Separator */}
      <div className="w-px bg-border"></div>

      {/* Output Section */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="text-muted-foreground whitespace-pre-line">
          {checkResult || teachingResult || currentExample.output}
        </div>
      </div>
    </div>
  );
}
