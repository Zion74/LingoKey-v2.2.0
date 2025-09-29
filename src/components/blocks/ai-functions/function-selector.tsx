import React from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FunctionTab } from "@/types/blocks/ai-functions";

interface FunctionSelectorProps {
  selectedFunction: string;
  onFunctionChange: (func: string) => void;
  functions: FunctionTab[];
  disabled?: boolean;
}

export function FunctionSelector({
  selectedFunction,
  onFunctionChange,
  functions,
  disabled = false,
}: FunctionSelectorProps) {
  if (!functions || functions.length === 0) {
    return null;
  }

  return (
    <Tabs
      value={selectedFunction}
      onValueChange={disabled ? undefined : onFunctionChange}
      className="w-full"
    >
      <TabsList className={`grid w-full grid-cols-${functions.length} h-10`}>
        {functions.map((func) => (
          <TabsTrigger
            key={func.value}
            value={func.value}
            className="text-sm"
            disabled={disabled}
          >
            {func.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
