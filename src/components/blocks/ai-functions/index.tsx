"use client";

import React, { useState, useEffect } from "react";
import { LanguageSelector } from "./language-selector";
import { LevelSelector } from "./level-selector";
import { MotherTongueSelector } from "./mother-tongue-selector";
import { ExplanationLanguageSelector } from "./explanation-language-selector";
import { FunctionSelector } from "./function-selector";
import { RephraserInterface } from "./rephraser-interface";
import { ExplainerInterface } from "./explainer-interface";
import { LearnerInterface } from "./learner-interface";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslations } from "next-intl";
import { AIFunctions } from "@/types/blocks/ai-functions";

export interface AiFunctionsProps {
  aiFunctions: AIFunctions;
  disabled?: boolean;
}

export default function AiFunctions({ aiFunctions, disabled = false }: AiFunctionsProps) {
  // 从localStorage获取保存的用户偏好
  const getStoredPreference = (key: string, defaultValue: string) => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(key) || defaultValue;
    }
    return defaultValue;
  };

  const [selectedLanguage, setSelectedLanguage] = useState(
    aiFunctions.languages?.[0]?.value || "chinese"
  );
  const [selectedLevel, setSelectedLevel] = useState("2");
  const [selectedMotherTongue, setSelectedMotherTongue] = useState("chinese");
  const [selectedExplanationLanguage, setSelectedExplanationLanguage] = useState("mother_tongue");
  const [selectedFunction, setSelectedFunction] = useState(
    aiFunctions.functions?.[0]?.value || "rephraser"
  );
  const t = useTranslations();

  // 初始化用户偏好
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedLanguage = localStorage.getItem('ai-target-language');
      const storedLevel = localStorage.getItem('ai-user-level');
      const storedMotherTongue = localStorage.getItem('ai-mother-tongue');
      const storedExplanationLanguage = localStorage.getItem('ai-explanation-language');
      const storedFunction = localStorage.getItem('ai-selected-function');

      if (storedLanguage) setSelectedLanguage(storedLanguage);
      if (storedLevel) setSelectedLevel(storedLevel);
      if (storedMotherTongue) setSelectedMotherTongue(storedMotherTongue);
      if (storedExplanationLanguage) setSelectedExplanationLanguage(storedExplanationLanguage);
      if (storedFunction) setSelectedFunction(storedFunction);
    }
  }, []);

  // 保存用户偏好到localStorage
  const savePreference = (key: string, value: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(key, value);
    }
  };

  // 处理目标语言变化，同时更新用户水平默认值
  const handleLanguageChange = (language: string) => {
    setSelectedLanguage(language);
    savePreference('ai-target-language', language);
    
    // 根据语言设置默认水平
    const defaultLevel = language === "chinese" ? "2" : "A2";
    setSelectedLevel(defaultLevel);
    savePreference('ai-user-level', defaultLevel);
  };

  const handleLevelChange = (level: string) => {
    setSelectedLevel(level);
    savePreference('ai-user-level', level);
  };

  const handleMotherTongueChange = (language: string) => {
    setSelectedMotherTongue(language);
    savePreference('ai-mother-tongue', language);
  };

  const handleExplanationLanguageChange = (language: string) => {
    setSelectedExplanationLanguage(language);
    savePreference('ai-explanation-language', language);
  };

  const handleFunctionChange = (func: string) => {
    setSelectedFunction(func);
    savePreference('ai-selected-function', func);
  };

  const renderInterface = () => {
    const commonProps = {
      language: selectedLanguage,
      userLevel: selectedLevel,
      motherTongue: selectedMotherTongue,
      explanationLanguage: selectedExplanationLanguage,
      disabled: aiFunctions.disabled
    };

    switch (selectedFunction) {
      case "rephraser":
        return <RephraserInterface 
          {...commonProps}
          config={aiFunctions.rephraser}
        />;
      case "explainer":
        return <ExplainerInterface 
          {...commonProps}
          config={aiFunctions.explainer}
        />;
      case "learner":
        return <LearnerInterface 
          {...commonProps}
          config={aiFunctions.learner}
        />;
      default:
        return <RephraserInterface 
          {...commonProps}
          config={aiFunctions.rephraser}
        />;
    }
  };

  return (
    <Card className="w-full">
      <CardContent className="space-y-6 pt-6">
        {/* 第一排：语言和水平选择器 */}
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
              {t("ai_functions.target_language")}
            </label>
            <LanguageSelector
              languages={aiFunctions.languages}
              selectedLanguage={selectedLanguage}
              onLanguageChange={handleLanguageChange}
              disabled={disabled}
            />
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
              {t("ai_functions.your_level")}
            </label>
            <LevelSelector
              targetLanguage={selectedLanguage}
              selectedLevel={selectedLevel}
              onLevelChange={handleLevelChange}
              disabled={disabled}
            />
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
              {t("ai_functions.mother_tongue")}
            </label>
            <MotherTongueSelector
              selectedMotherTongue={selectedMotherTongue}
              onMotherTongueChange={handleMotherTongueChange}
              disabled={disabled}
            />
          </div>
          <div className="flex items-center gap-2 min-w-0 ml-auto">
            <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
              {t("ai_functions.explanation_language")}
            </label>
            <ExplanationLanguageSelector
              selectedExplanationLanguage={selectedExplanationLanguage}
              onExplanationLanguageChange={handleExplanationLanguageChange}
              disabled={disabled}
            />
          </div>
        </div>
        
        {/* 第二排：AI功能选择 */}
        <FunctionSelector
          functions={aiFunctions.functions}
          selectedFunction={selectedFunction}
          onFunctionChange={handleFunctionChange}
          disabled={disabled}
        />
        
        {/* 第三排：输入输出界面 */}
        {renderInterface()}
      </CardContent>
    </Card>
  );
}
