import React from 'react';

interface SyntaxHighlightedLineProps {
  code: string;
  isWarningLine?: boolean;
}

const KEYWORDS = new Set([
  'from',
  'import',
  'def',
  'return',
  'for',
  'in',
  'if',
  'else',
  'elif',
  'continue',
  'break',
  'pass',
  'class',
  'not',
  'and',
  'or',
  'None',
  'True',
  'False',
]);

export const SyntaxHighlightedLine: React.FC<SyntaxHighlightedLineProps> = ({
  code,
  isWarningLine = false,
}) => {
  if (!code || code === ' ') {
    return <span>&nbsp;</span>;
  }

  // Tokenize strings, decorators, comments, words, and punctuation
  const tokenRegex = /(#.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[A-Za-z_][A-Za-z0-9_.]*|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(code)) !== null) {
    if (match.index > lastIndex) {
      parts.push(code.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${match.index}-${token}`;

    if (token.startsWith('#')) {
      parts.push(
        <span
          key={key}
          className={
            isWarningLine
              ? 'text-light-on-warning-container dark:text-dark-on-warning-container opacity-80'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }
        >
          {token}
        </span>
      );
    } else if (token.startsWith('"') || token.startsWith("'")) {
      parts.push(
        <span
          key={key}
          className={
            isWarningLine
              ? 'font-medium'
              : 'text-light-on-success-container dark:text-dark-success'
          }
        >
          {token}
        </span>
      );
    } else if (token.startsWith('@')) {
      parts.push(
        <span
          key={key}
          className="text-light-on-secondary-container dark:text-dark-secondary"
        >
          {token}
        </span>
      );
    } else if (KEYWORDS.has(token)) {
      parts.push(
        <span
          key={key}
          className={
            isWarningLine
              ? 'font-medium'
              : 'text-light-primary dark:text-dark-primary font-medium'
          }
        >
          {token}
        </span>
      );
    } else {
      parts.push(token);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < code.length) {
    parts.push(code.slice(lastIndex));
  }

  return <>{parts}</>;
};
