import { Button } from "@/types/blocks/base";

export interface LanguageOption {
  value: string;
  label: string;
}

export interface FunctionTab {
  value: string;
  label: string;
}

export interface AIFunctionExample {
  input: string;
  output: string;
}

export interface AIFunctionConfig {
  placeholder?: string;
  examples?: {
    chinese?: AIFunctionExample;
    english?: AIFunctionExample;
  };
}

export interface AIFunctionInterfaceProps {
  language: string;
  userLevel: string;
  motherTongue: string;
  explanationLanguage: string;
  config?: AIFunctionConfig;
  disabled?: boolean;
}

export interface AIFunctions {
  // disabled?: boolean;
  // name?: string;
  // title?: string;
  // description?: string;
  languages?: LanguageOption[];
  functions?: FunctionTab[];
  rephraser?: AIFunctionConfig;
  explainer?: AIFunctionConfig;
  learner?: AIFunctionConfig;
  buttons?: Button[];
}