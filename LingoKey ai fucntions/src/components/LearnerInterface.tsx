import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Clipboard, X } from 'lucide-react';

interface LearnerInterfaceProps {
  language: string;
}

export function LearnerInterface({ language }: LearnerInterfaceProps) {
  const [inputText, setInputText] = useState('');
  const [userSentence, setUserSentence] = useState('');
  const [teachingResult, setTeachingResult] = useState<any>(null);
  const [checkResult, setCheckResult] = useState<any>(null);
  const [isTeaching, setIsTeaching] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  const examples = {
    chinese: {
      input: 'break the ice',
      teaching: `含义和语境：
"Break the ice" 意思是打破僵局或缓解紧张气氛，通常用于社交场合的开始阶段。

使用场景：
1. 商务会议开始时，主持人讲笑话来break the ice
2. 聚会上不认识的人之间需要有人break the ice
3. 第一次约会时，可以用共同话题来break the ice

练习任务：
请用"break the ice"造一个句子，描述你在新环境中如何与陌生人开始对话。`,
      userInput: 'I told a funny story to break the ice at the party.',
      feedback: '很好！你的句子语法正确，用法恰当。"told a funny story"是一个很好的破冰方式。你可以尝试添加更多细节，比如"I told a funny story about my travel experience to break the ice at the party."'
    },
    english: {
      input: 'piece of cake',
      teaching: `Meaning & Context:
"Piece of cake" means something is very easy to do or accomplish. It's an informal expression used in casual conversations.

Real-world scenarios:
1. When someone asks if you can handle a simple task at work
2. Describing an easy exam or test to your friends  
3. Reassuring someone that a task they're worried about is actually simple

Practice Prompt:
Create a sentence using "piece of cake" to describe something you find easy to do.`,
      userInput: 'Learning to ride a bike was a piece of cake for me.',
      feedback: 'Excellent! Your sentence is grammatically correct and uses the idiom appropriately. You could also enhance it by adding when or how: "Learning to ride a bike was a piece of cake for me when I was five years old."'
    }
  };

  const placeholder = language === 'chinese' 
    ? '输入要学习的英文表达...' 
    : 'Enter an expression to learn...';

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
    setUserSentence('');
    setTeachingResult(null);
    setCheckResult(null);
  };

  const handleTeach = () => {
    setIsTeaching(true);
    setCheckResult(null);
    // 模拟API调用
    setTimeout(() => {
      const output = language === 'chinese' 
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
      const feedback = language === 'chinese' 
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
        <div className="relative border-b" style={{ height: teachingResult ? '50%' : '100%' }}>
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
            onClick={handleTeach} 
            className="absolute bottom-4 right-6"
            disabled={!inputText || isTeaching}
            style={{ backgroundColor: 'oklch(0.596 0.145 163.225)' }}
          >
            {isTeaching ? '教学中...' : '教我！'}
          </Button>
        </div>

        {teachingResult && (
          <div className="relative" style={{ height: '50%' }}>
            <Textarea 
              value={userSentence}
              onChange={(e) => setUserSentence(e.target.value)}
              placeholder=""
              className="h-full resize-none border-0 rounded-none shadow-none focus-visible:ring-0 p-6 pb-20"
            />
            {!userSentence && (
              <div className="absolute top-6 left-6 text-muted-foreground pointer-events-none">
                在这里输入你的句子...
              </div>
            )}
            <Button 
              onClick={handleCheck} 
              className="absolute bottom-4 right-6"
              disabled={!userSentence || isChecking}
              style={{ backgroundColor: 'oklch(0.596 0.145 163.225)' }}
            >
              {isChecking ? '检查中...' : '检查我的句子'}
            </Button>
          </div>
        )}
      </div>

      {/* Separator */}
      <div className="w-px bg-border"></div>

      {/* Output Section */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="text-muted-foreground whitespace-pre-line">
          {checkResult ? 
            `${teachingResult}\n\n${checkResult}` :
            teachingResult || examples[language as keyof typeof examples].teaching
          }
        </div>
      </div>
    </div>
  );
}