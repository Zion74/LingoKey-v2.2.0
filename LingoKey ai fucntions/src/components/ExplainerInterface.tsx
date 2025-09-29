import React, { useState } from 'react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Clipboard, X } from 'lucide-react';

interface ExplainerInterfaceProps {
  language: string;
}

export function ExplainerInterface({ language }: ExplainerInterfaceProps) {
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const examples = {
    chinese: {
      input: 'serendipity',
      output: `释义：意外发现美好事物的能力；偶然的幸运发现

同义词：chance, fortune, luck

反义词：misfortune, bad luck, adversity

例句：
1. 在书店偶然发现这本书真是一个serendipity。
2. Their meeting was pure serendipity - they happened to sit next to each other on the plane.`
    },
    english: {
      input: 'procrastinate',
      output: `Explanation: To delay or postpone doing something that should be done, often because you don't want to do it or find it unpleasant.

Synonyms: delay, postpone, defer

Antonyms: expedite, hasten, advance

Examples:
1. I tend to procrastinate when it comes to cleaning my room.
2. Don't procrastinate on your homework - start it early so you have time to do it well.`
    }
  };

  const placeholder = language === 'chinese' 
    ? '输入要解释的英文单词或短语...' 
    : 'Enter a word or phrase to explain...';

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setInputText(text);
    } catch (err) {
      console.error('Failed to read clipboard contents: ', err);
    }
  };

  const handleClear = () => {
    setInputText('');
    setResult(null);
  };

  const handleExplain = () => {
    setIsLoading(true);
    // 模拟API调用
    setTimeout(() => {
      const output = language === 'chinese' 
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
            onChange={(e) => setInputText(e.target.value)}
            placeholder=""
            className="h-full resize-none border-0 rounded-none shadow-none focus-visible:ring-0 p-6 pb-20"
          />
          {!inputText && (
            <div className="absolute top-6 left-6 text-muted-foreground pointer-events-none">
              {examples[language as keyof typeof examples].input}
            </div>
          )}
          <div className="absolute bottom-4 left-6 flex gap-2">
            <Button 
              onClick={handlePaste}
              variant="outline" 
              size="sm"
            >
              <Clipboard className="w-4 h-4 mr-1" />
              Paste
            </Button>
            <Button 
              onClick={handleClear}
              variant="outline" 
              size="sm"
            >
              <X className="w-4 h-4 mr-1" />
              Clear
            </Button>
          </div>
          <Button 
            onClick={handleExplain} 
            className="absolute bottom-4 right-6"
            disabled={!inputText || isLoading}
            style={{ backgroundColor: 'oklch(0.596 0.145 163.225)' }}
          >
            {isLoading ? '解释中...' : '解释'}
          </Button>
        </div>
      </div>

      {/* Separator */}
      <div className="w-px bg-border"></div>

      {/* Output Section */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="text-muted-foreground whitespace-pre-line">
          {result || examples[language as keyof typeof examples].output}
        </div>
      </div>
    </div>
  );
}