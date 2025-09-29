import React, { useState } from 'react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Clipboard, X } from 'lucide-react';

interface RephraserInterfaceProps {
  language: string;
}

export function RephraserInterface({ language }: RephraserInterfaceProps) {
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const examples = {
    chinese: {
      input: '这个东西很好用，我很喜欢它。',
      output: '自然度：较不自然\n\n润色建议：\n1. 这款产品非常实用，我对它爱不释手。\n2. 这个工具真的很棒，用起来特别顺手。\n3. 这东西质量不错，我挺满意的。'
    },
    english: {
      input: 'This thing is very good and I like it a lot.',
      output: 'Naturalness: Somewhat unnatural\n\nSuggestions:\n1. This product is excellent and I absolutely love it.\n2. This is a fantastic item - I\'m really impressed with it.\n3. I\'m quite pleased with this purchase - it works perfectly.'
    }
  };

  const placeholder = language === 'chinese' 
    ? '请输入需要润色的中文文本...' 
    : 'Enter English text to be rephrased...';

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

  const handleRephrase = () => {
    setIsLoading(true);
    // 模拟API调用
    setTimeout(() => {
      const output = language === 'chinese' 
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
            onClick={handleRephrase} 
            className="absolute bottom-4 right-6"
            disabled={!inputText || isLoading}
            style={{ backgroundColor: 'oklch(0.596 0.145 163.225)' }}
          >
            {isLoading ? '润色中...' : '润色'}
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