import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Clipboard, X } from "lucide-react";
import { AIFunctionConfig } from "@/types/blocks/ai-functions";

interface RephraserInterfaceProps {
  language: string;
  config?: AIFunctionConfig;
  disabled?: boolean;
}

export function RephraserInterface({
  language,
  config,
  disabled = false,
}: RephraserInterfaceProps) {
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const currentExample =
    config?.examples?.[language as keyof typeof config.examples];
  const placeholder = config?.placeholder || "Enter text to rephrase...";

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
    setResult(null);
  };

  const handleRephrase = () => {
    setIsLoading(true);
    // 模拟API调用
    setTimeout(() => {
      const output =
        language === "chinese"
          ? `自然度：较不自然

总体反馈：原文表达比较简单，可以使用更丰富的词汇和表达方式。

润色建议：

1. 这款产品性能卓越，让我印象深刻。
   解释：使用了更正式的词汇

2. 这个工具真的很实用，我非常喜欢。
   解释：语气更自然

3. 这东西质量很棒，用起来很舒服。
   解释：表达更生动`
          : `Naturalness: Somewhat unnatural

Overall feedback: The original text is quite simple and could benefit from more varied vocabulary.

Suggestions:

1. This product is outstanding and I'm thoroughly impressed.
   Explanation: More sophisticated vocabulary

2. This tool is incredibly useful - I absolutely love it.
   Explanation: More natural tone

3. This item is fantastic and works like a charm.
   Explanation: More vivid expression`;

      setResult(output);
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="flex h-[500px]">
      {/* Input Section */}
      <div className="flex-1 flex flex-col">
        <div className="relative flex-1">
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
            onClick={handleRephrase}
            className="absolute bottom-4 right-6"
            disabled={disabled || !inputText || isLoading}
            style={{ backgroundColor: "oklch(0.596 0.145 163.225)" }}
          >
            {isLoading ? "Processing..." : "Rephrase"}
          </Button>
        </div>
      </div>

      {/* Separator */}
      <div className="w-px bg-border"></div>

      {/* Output Section */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="text-muted-foreground whitespace-pre-line">
          {result || currentExample.output}
        </div>
      </div>
    </div>
  );
}
