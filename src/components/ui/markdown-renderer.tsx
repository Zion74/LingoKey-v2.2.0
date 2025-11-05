import React from 'react';
import MarkdownIt from 'markdown-it';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  breaks: true,
});

export function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const htmlContent = md.render(content);

  return (
    <div 
      className={`prose prose-sm max-w-none text-muted-foreground ${className}`}
      dangerouslySetInnerHTML={{ __html: htmlContent }}
      style={{
        lineHeight: '1.6',
      }}
    />
  );
}

export default MarkdownRenderer;