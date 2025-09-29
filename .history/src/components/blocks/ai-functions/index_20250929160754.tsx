"use client";

import React, { useState } from "react";
import { LanguageSelector } from "./language-selector";
import { FunctionSelector } from "./function-selector";
import { RephraserInterface } from "./rephraser-interface";
import { ExplainerInterface } from "./explainer-interface";
import { LearnerInterface } from "./learner-interface";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslations } from "next-intl";
import { AIFunctions } from "@/types/blocks/ai-functions";

export interface AiFunctionsProps {
  aiFunctions: AIFunctions;
  disabled?: boolean;
}

export default function AiFunctions({ aiFunctions, disabled = false }: AiFunctionsProps) {
  const [selectedLanguage, setSelectedLanguage] = useState(
    aiFunctions.languages?.[0]?.value || "chinese"
  );
  const [selectedFunction, setSelectedFunction] = useState(
    aiFunctions.functions?.[0]?.value || "rephraser"
  );
  const t = useTranslations();

  const renderInterface = () => {
    switch (selectedFunction) {
      case "rephraser":
        return <RephraserInterface 
          language={selectedLanguage} 
          config={aiFunctions.rephraser}
          disabled={aiFunctions.disabled}
        />;
      case "explainer":
        return <ExplainerInterface 
          language={selectedLanguage} 
          config={aiFunctions.explainer}
          disabled={aiFunctions.disabled}
        />;
      case "learner":
        return <LearnerInterface 
          language={selectedLanguage} 
          config={aiFunctions.learner}
          disabled={aiFunctions.disabled}
        />;
      default:
        return <RephraserInterface 
          language={selectedLanguage} 
          config={aiFunctions.rephraser}
          disabled={aiFunctions.disabled}
        />;
    }
  };

  return (
    <section className="py-16">
      <div className="container">
        {/* Main Interface */}
        <div className="max-w-6xl mx-auto">
          <div className="border rounded-md overflow-hidden bg-background shadow-sm">
            {/* Controls */}
            <div className="p-6 border-b bg-muted/10">
              <div className="flex items-center gap-6 flex-wrap">
                {/* Language Selection */}
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">
                    {aiFunctions.target_language}
                  </span>
                  <LanguageSelector
                    selectedLanguage={selectedLanguage}
                    onLanguageChange={setSelectedLanguage}
                    languages={aiFunctions.languages || []}
                    disabled={disabled}
                  />
                </div>

                {/* Function Selection */}
                <div className="flex-1 min-w-0">
                  <FunctionSelector
                    selectedFunction={selectedFunction}
                    onFunctionChange={setSelectedFunction}
                    functions={aiFunctions.functions || []}
                    disabled={disabled}
                  />
                </div>
              </div>
            </div>

            {/* Function Interface */}
            {renderInterface()}
          </div>
        </div>
      </div>
    </section>
  );
}
