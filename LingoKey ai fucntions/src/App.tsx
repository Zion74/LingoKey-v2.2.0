import React, { useState } from "react";
import { LanguageSelector } from "./components/LanguageSelector";
import { FunctionSelector } from "./components/FunctionSelector";
import { RephraserInterface } from "./components/RephraserInterface";
import { ExplainerInterface } from "./components/ExplainerInterface";
import { LearnerInterface } from "./components/LearnerInterface";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./components/ui/card";

export default function App() {
  const [selectedLanguage, setSelectedLanguage] =
    useState("chinese");
  const [selectedFunction, setSelectedFunction] =
    useState("rephraser");

  const renderInterface = () => {
    switch (selectedFunction) {
      case "rephraser":
        return (
          <RephraserInterface language={selectedLanguage} />
        );
      case "explainer":
        return (
          <ExplainerInterface language={selectedLanguage} />
        );
      case "learner":
        return <LearnerInterface language={selectedLanguage} />;
      default:
        return (
          <RephraserInterface language={selectedLanguage} />
        );
    }
  };

  const getFunctionTitle = () => {
    switch (selectedFunction) {
      case "rephraser":
        return "The Rephraser - 智能润色";
      case "explainer":
        return "The Native Explainer - 母语释义";
      case "learner":
        return "The Expression Learner - 地道表达学习";
      default:
        return "LingoKey";
    }
  };

  const getFunctionDescription = () => {
    switch (selectedFunction) {
      case "rephraser":
        return "提供文本润色服务，判断自然度并给出3个改进版本";
      case "explainer":
        return "用目标语言解释单词和短语，提供同义词、反义词和例句";
      case "learner":
        return "学习地道表达的含义、使用场景，并提供练习机会";
      default:
        return "";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center py-6">
          <h1 className="text-3xl mb-2">LingoKey</h1>
          <p className="text-muted-foreground">
            AI驱动的语言学习助手
          </p>
        </div>

        {/* Main Interface */}
        <div className="px-4 pb-8">
          <div className="border rounded-lg overflow-hidden bg-background">
            {/* Controls */}
            <div className="p-4 border-b bg-muted/20">
              <div className="flex items-center gap-4">
                {/* Language Selection */}
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground whitespace-nowrap">Target Language</span>
                  <LanguageSelector
                    selectedLanguage={selectedLanguage}
                    onLanguageChange={setSelectedLanguage}
                  />
                </div>

                {/* Function Selection */}
                <div className="flex-1">
                  <FunctionSelector
                    selectedFunction={selectedFunction}
                    onFunctionChange={setSelectedFunction}
                  />
                </div>
              </div>
            </div>

            {/* Function Interface */}
            {renderInterface()}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center pb-6 text-sm text-muted-foreground">
          <p>LingoKey - 让语言学习更自然、更高效</p>
        </div>
      </div>
    </div>
  );
}