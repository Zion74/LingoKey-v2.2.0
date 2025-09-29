import React from 'react';
import { Tabs, TabsList, TabsTrigger } from './ui/tabs';

interface FunctionSelectorProps {
  selectedFunction: string;
  onFunctionChange: (func: string) => void;
}

export function FunctionSelector({ selectedFunction, onFunctionChange }: FunctionSelectorProps) {
  return (
    <Tabs value={selectedFunction} onValueChange={onFunctionChange} className="w-full">
      <TabsList className="grid w-full grid-cols-3 h-10">
        <TabsTrigger value="rephraser" className="text-sm">智能润色</TabsTrigger>
        <TabsTrigger value="explainer" className="text-sm">母语释义</TabsTrigger>
        <TabsTrigger value="learner" className="text-sm">表达学习</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}