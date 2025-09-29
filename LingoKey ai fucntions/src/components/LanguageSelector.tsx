import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface LanguageSelectorProps {
  selectedLanguage: string;
  onLanguageChange: (language: string) => void;
}

export function LanguageSelector({ selectedLanguage, onLanguageChange }: LanguageSelectorProps) {
  return (
    <Select value={selectedLanguage} onValueChange={onLanguageChange}>
      <SelectTrigger className="w-36 h-10 text-sm">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="chinese">中文</SelectItem>
        <SelectItem value="english">English</SelectItem>
        <SelectItem value="french">Français</SelectItem>
        <SelectItem value="spanish">Español</SelectItem>
        <SelectItem value="german">Deutsch</SelectItem>
        <SelectItem value="japanese">日本語</SelectItem>
        <SelectItem value="korean">한국어</SelectItem>
      </SelectContent>
    </Select>
  );
}