import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Clipboard, X } from "lucide-react";
import { AIFunctionInterfaceProps } from "@/types/blocks/ai-functions";
import { MarkdownRenderer } from "@/components/ui/markdown-renderer";

export function LearnerInterface({ 
  language, 
  userLevel,
  motherTongue,
  explanationLanguage,
  config, 
  disabled = false 
}: AIFunctionInterfaceProps) {
  const [inputText, setInputText] = useState("");
  const [userSentence, setUserSentence] = useState("");
  const [teachingResult, setTeachingResult] = useState<string | null>(null);
  const [checkResult, setCheckResult] = useState<string | null>(null);
  const [isTeaching, setIsTeaching] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  const currentExample = config?.examples?.[language as keyof typeof config.examples];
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

  const handleTeach = async () => {
    if (!inputText.trim()) return;
    
    setIsTeaching(true);
    setCheckResult(null);
    setTeachingResult(null);
    
    try {
      const response = await fetch('/api/ai/teach-expression', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          expression: inputText.trim(),
          language: language === 'chinese' ? 'zh' : 'en'
        }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success && data.content) {
        setTeachingResult(data.content);
      } else {
        throw new Error(data.error || 'Failed to get response from AI service');
      }
    } catch (error) {
      console.error('Error calling teach-expression API:', error);
      const errorMessage = language === 'chinese'
        ? '处理请求时出现错误，请稍后重试。'
        : 'An error occurred while processing your request. Please try again later.';
      setTeachingResult(errorMessage);
    } finally {
      setIsTeaching(false);
    }
  };

  const handleCheck = async () => {
    if (!userSentence.trim() || !inputText.trim()) return;
    
    setIsChecking(true);
    setCheckResult(null);
    
    try {
      const response = await fetch('/api/ai/learner', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          expression: inputText.trim(),
          userSentence: userSentence.trim(),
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
      
      if (data.success && data.content) {
        setCheckResult(data.content);
      } else {
        throw new Error(data.error || 'Failed to get response from AI service');
      }
    } catch (error) {
      console.error('Error calling check-practice API:', error);
      const errorMessage = language === 'chinese'
        ? '处理请求时出现错误，请稍后重试。'
        : 'An error occurred while processing your request. Please try again later.';
      setCheckResult(errorMessage);
    } finally {
      setIsChecking(false);
    }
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
              onChange={disabled ? undefined : (e) => setUserSentence(e.target.value)}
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
        {checkResult ? (
          <MarkdownRenderer content={checkResult} />
        ) : teachingResult ? (
          <MarkdownRenderer content={teachingResult} />
        ) : (
          <div className="text-muted-foreground whitespace-pre-line">
            {currentExample.output}
          </div>
        )}
      </div>
    </div>
  );
}
