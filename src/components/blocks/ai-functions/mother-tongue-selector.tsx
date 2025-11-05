import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface MotherTongueSelectorProps {
  selectedMotherTongue: string;
  onMotherTongueChange: (language: string) => void;
  disabled?: boolean;
}

export function MotherTongueSelector({
  selectedMotherTongue,
  onMotherTongueChange,
  disabled = false,
}: MotherTongueSelectorProps) {
  const motherTongueOptions = [
    { value: "chinese", label: "中文" },
    { value: "english", label: "English" },
    { value: "japanese", label: "日本語" },
    { value: "korean", label: "한국어" },
    { value: "spanish", label: "Español" },
    { value: "french", label: "Français" },
    { value: "german", label: "Deutsch" },
    { value: "italian", label: "Italiano" },
    { value: "portuguese", label: "Português" },
    { value: "russian", label: "Русский" },
    { value: "arabic", label: "العربية" },
    { value: "hindi", label: "हिन्दी" },
  ];

  return (
    <Select 
      value={selectedMotherTongue} 
      onValueChange={disabled ? undefined : onMotherTongueChange}
      disabled={disabled}
    >
      <SelectTrigger className="w-32 h-10 text-sm">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {motherTongueOptions.map((language) => (
          <SelectItem key={language.value} value={language.value}>
            {language.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}