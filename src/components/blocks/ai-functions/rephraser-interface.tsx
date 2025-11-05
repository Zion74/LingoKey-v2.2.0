import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Clipboard, X } from "lucide-react";
import { AIFunctionInterfaceProps } from "@/types/blocks/ai-functions";
import { MarkdownRenderer } from "@/components/ui/markdown-renderer";

export function RephraserInterface({ 
  language, 
  userLevel,
  motherTongue,
  explanationLanguage,
  config, 
  disabled = false 
}: AIFunctionInterfaceProps) {
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const currentExample = config?.examples?.[language as keyof typeof config.examples];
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

  const handleRephrase = async () => {
    if (!inputText.trim()) return;
    
    setIsLoading(true);
    setResult(null);
    
    try {
      const response = await fetch('/api/ai/rephraser', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: inputText.trim(),
          language: language === 'chinese' ? 'zh' : 'en',
          userLevel: userLevel,
          motherTongue: motherTongue,
          explanationLanguage: explanationLanguage
        }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success && data.markdown) {
        setResult(data.markdown);
      } else {
        throw new Error(data.error || 'Failed to get response from AI service');
      }
    } catch (error) {
      console.error('Error calling rephraser API:', error);
      const errorMessage = language === 'chinese'
        ? '处理请求时出现错误，请稍后重试。'
        : 'An error occurred while processing your request. Please try again later.';
      setResult(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-[500px]">
      {/* Input Section */}
      <div className="flex-1 flex flex-col">
        <div className="relative flex-1">
          <Textarea
            value={inputText}
            onChange={disabled ? undefined : (e) => setInputText(e.target.value)}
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
        {result ? (
          <MarkdownRenderer content={result} />
        ) : (
          <div className="text-muted-foreground whitespace-pre-line">
            {currentExample.output}
          </div>
        )}
      </div>
    </div>
  );
}
