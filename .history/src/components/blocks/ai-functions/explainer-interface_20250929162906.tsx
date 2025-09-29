import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Clipboard, X } from "lucide-react";
import { AIFunctionConfig } from "@/types/blocks/ai-functions";

interface ExplainerInterfaceProps {
  language: string;
  config?: AIFunctionConfig;
  disabled?: boolean;
}

export function ExplainerInterface({
  language,
  config,
  disabled = false,
}: ExplainerInterfaceProps) {
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const currentExample =
    config?.examples?.[language as keyof typeof config.examples];
  const placeholder = config?.placeholder || "Enter text to explain...";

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

  const handleExplain = () => {
    setIsLoading(true);
    // 模拟API调用
    setTimeout(() => {
      const output =
        language === "chinese"
          ? `详细释义：
指推迟或延后应该完成的事情，通常是因为不想做或觉得不愉快。

同义词：
延迟、拖延、推迟

反义词：
立即行动、迅速完成、及时处理

例句：
1. 我总是在写作业的时候拖延症发作。
2. 不要在重要工作上procrastinate，这样会影响效率。`
          : `Explanation:
To delay or postpone doing something that should be done, often because you don't want to do it.

Synonyms:
delay, postpone, defer

Antonyms:
expedite, hasten, advance

Examples:
1. I tend to procrastinate when it comes to difficult tasks.
2. Don't procrastinate on important deadlines - plan ahead.`;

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
            onClick={handleExplain}
            className="absolute bottom-4 right-6"
            disabled={disabled || !inputText || isLoading}
            style={{ backgroundColor: "oklch(0.596 0.145 163.225)" }}
          >
            {isLoading ? "Processing..." : "Explain"}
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
