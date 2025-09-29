import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LanguageOption } from "@/types/blocks/ai-functions";

interface LanguageSelectorProps {
  selectedLanguage: string;
  onLanguageChange: (language: string) => void;
  languages: LanguageOption[];
  disabled?: boolean;
}

export function LanguageSelector({
  selectedLanguage,
  onLanguageChange,
  languages,
  disabled = false,
}: LanguageSelectorProps) {
  if (!languages || languages.length === 0) {
    return null;
  }

  return (
    <Select 
      value={selectedLanguage} 
      onValueChange={disabled ? undefined : onLanguageChange}
      disabled={disabled}
    >
      <SelectTrigger className="w-36 h-10 text-sm">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {languages.map((language) => (
          <SelectItem key={language.value} value={language.value}>
            {language.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
