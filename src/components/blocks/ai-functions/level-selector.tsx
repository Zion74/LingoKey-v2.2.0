import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface LevelSelectorProps {
  selectedLevel: string;
  onLevelChange: (level: string) => void;
  targetLanguage: string;
  disabled?: boolean;
}

export function LevelSelector({
  selectedLevel,
  onLevelChange,
  targetLanguage,
  disabled = false,
}: LevelSelectorProps) {
  // 根据目标语言确定水平选项
  const getLevelOptions = () => {
    if (targetLanguage === "chinese") {
      return [
        { value: "1", label: "1级" },
        { value: "2", label: "2级" },
        { value: "3", label: "3级" },
        { value: "4", label: "4级" },
        { value: "5", label: "5级" },
        { value: "6", label: "6级" },
      ];
    } else {
      return [
        { value: "A1", label: "A1" },
        { value: "A2", label: "A2" },
        { value: "B1", label: "B1" },
        { value: "B2", label: "B2" },
        { value: "C1", label: "C1" },
        { value: "C2", label: "C2" },
      ];
    }
  };

  const levelOptions = getLevelOptions();

  return (
    <Select 
      value={selectedLevel} 
      onValueChange={disabled ? undefined : onLevelChange}
      disabled={disabled}
    >
      <SelectTrigger className="w-20 h-10 text-sm">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {levelOptions.map((level) => (
          <SelectItem key={level.value} value={level.value}>
            {level.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}