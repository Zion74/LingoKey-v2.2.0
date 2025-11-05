import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ExplanationLanguageSelectorProps {
  selectedExplanationLanguage: string;
  onExplanationLanguageChange: (language: string) => void;
  disabled?: boolean;
}

export function ExplanationLanguageSelector({
  selectedExplanationLanguage,
  onExplanationLanguageChange,
  disabled = false,
}: ExplanationLanguageSelectorProps) {
  const explanationLanguageOptions = [
    { value: "mother_tongue", label: "Mother Tongue" },
    { value: "chinese", label: "中文" },
    { value: "english", label: "English" },
  ];

  return (
    <Select 
      value={selectedExplanationLanguage} 
      onValueChange={disabled ? undefined : onExplanationLanguageChange}
      disabled={disabled}
    >
      <SelectTrigger className="w-36 h-10 text-sm">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {explanationLanguageOptions.map((language) => (
          <SelectItem key={language.value} value={language.value}>
            {language.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}