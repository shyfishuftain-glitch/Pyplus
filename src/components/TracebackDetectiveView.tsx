import React, { useState } from 'react';
import { AppScreen } from '../types';
import { TRACEBACK_CASES } from '../data/pypulseData';
import { MaterialIcon } from './MaterialIcon';
import { SyntaxHighlightedLine } from './SyntaxHighlightedLine';

interface TracebackDetectiveViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigate: (screen: AppScreen) => void;
  onAwardXp: (amount: number) => void;
}

export const TracebackDetectiveView: React.FC<TracebackDetectiveViewProps> = ({
  isDark,
  onToggleTheme,
  onNavigate,
  onAwardXp,
}) => {
  const [caseIdx, setCaseIdx] = useState(0);
  const currentCase = TRACEBACK_CASES[caseIdx];

  const [selectedLine, setSelectedLine] = useState<number>(currentCase.correctLine);
  const [selectedFixId, setSelectedFixId] = useState<string>(currentCase.fixOptions[0].id);
  const [feedback, setFeedback] = useState<{
    type: 'hint' | 'success' | 'retry';
    message: string;
  } | null>(null);
  const [solvedCases, setSolvedCases] = useState<Set<string>>(new Set());

  const loadCase = (nextIdx: number) => {
    const nextCase = TRACEBACK_CASES[nextIdx];
    setCaseIdx(nextIdx);
    setSelectedLine(nextCase.correctLine);
    setSelectedFixId(nextCase.fixOptions[0].id);
    setFeedback(null);
  };

  const handleVerifyFix = () => {
    const chosenOption = currentCase.fixOptions.find((o) => o.id === selectedFixId);
    const isCorrect =
      selectedLine === currentCase.correctLine && Boolean(chosenOption?.isCorrect);

    if (isCorrect) {
      const alreadySolved = solvedCases.has(currentCase.id);
      if (!alreadySolved) {
        setSolvedCases((prev) => new Set(prev).add(currentCase.id));
        onAwardXp(currentCase.xpReward);
      }
      setFeedback({
        type: 'success',
        message: alreadySolved
          ? 'Buggy line and safe fix verified! Move on to the next case.'
          : `Nice catch! Line ${currentCase.correctLine} is fixed safely. +${currentCase.xpReward} XP earned.`,
      });
    } else {
      setFeedback({
        type: 'retry',
        message:
          'Good try—double-check which line raises the traceback and pick the safest replacement.',
      });
    }
  };

  const progressPercent = Math.round(((caseIdx + 1) / TRACEBACK_CASES.length) * 100);

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background relative">
      {/* Contextual Task Flow Header */}
      <header className="sticky top-0 z-30 bg-light-background dark:bg-dark-background border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin md:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={() => onNavigate('companion')}
          aria-label="Back to Home Dashboard"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary shrink-0"
        >
          <MaterialIcon name="arrow_back" className="text-[18px]" />
        </button>

        {/* Drill Progress */}
        <div className="flex-1 max-w-md flex flex-col gap-gutter-xs min-w-0">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-background dark:text-dark-on-background">
              Traceback Detective
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {caseIdx + 1} / {TRACEBACK_CASES.length}
            </span>
          </div>
          <div
            className="w-full h-1.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Case ${caseIdx + 1} of ${TRACEBACK_CASES.length}`}
          >
            <div
              className="h-full rounded-full bg-light-primary dark:bg-dark-primary transition-all duration-progress-fill ease-progress-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <span
            role="status"
            aria-label={`${currentCase.xpReward} XP reward`}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm tabular-nums"
          >
            <MaterialIcon
              name="bolt"
              filled
              className="text-[15px] text-light-secondary dark:text-dark-secondary"
            />
            <span>+{currentCase.xpReward} XP</span>
          </span>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to Clean Light Mode' : 'Switch to Midnight OLED Dark Mode'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <MaterialIcon name={isDark ? 'light_mode' : 'dark_mode'} className="text-[18px]" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-md md:max-w-3xl mx-auto px-page-margin py-gutter-lg pb-28 flex flex-col gap-gutter-lg">
        {/* Case selector */}
        <div className="flex items-center justify-between gap-gutter-sm flex-wrap">
          <div className="flex items-center gap-gutter-xs">
            {TRACEBACK_CASES.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => loadCase(idx)}
                className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm tabular-nums transition-colors ${
                  idx === caseIdx
                    ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                    : 'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                Case {idx + 1}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => onNavigate('parsons')}
              className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
            >
              Parsons Problems
            </button>
            <span className="text-light-outline dark:text-dark-outline" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={() => onNavigate('flashcards')}
              className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
            >
              Flashcards
            </button>
          </div>
        </div>

        {/* Traceback Clue Card */}
        <section aria-labelledby="clue-heading">
          <article className="w-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm flex-wrap">
              <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-code text-code-sm">
                <MaterialIcon name="bug_report" className="text-[15px]" />
                <span>{currentCase.errorBadge}</span>
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Step 1 of 2
              </span>
            </div>
            <h1
              id="clue-heading"
              className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface"
            >
              {currentCase.title}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {currentCase.description}
            </p>
          </article>
        </section>

        {/* 10-Line Tappable Python Snippet */}
        <section aria-label="10-line Python snippet">
          <div
            className="rounded-lg bg-light-surface-variant dark:bg-dark-surface-variant border border-light-outline-variant dark:border-dark-outline-variant p-gutter-sm font-code font-code-ligatures text-code-sm overflow-x-auto flex flex-col gap-gutter-xs"
            role="radiogroup"
            aria-label="Select the buggy line"
          >
            {currentCase.lines.map((lineText, idx) => {
              const lineNum = idx + 1;
              const active = selectedLine === lineNum;
              return (
                <button
                  key={`${currentCase.id}-ln-${lineNum}`}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setSelectedLine(lineNum);
                    setFeedback(null);
                  }}
                  className={`w-full text-left px-gutter-sm py-gutter-xs rounded-sm flex items-center gap-gutter-md transition-colors duration-state-change ${
                    active
                      ? 'bg-light-primary-container dark:bg-dark-primary-container border border-light-primary dark:border-dark-primary'
                      : 'hover:bg-light-surface dark:hover:bg-dark-surface'
                  }`}
                >
                  <span
                    className={`w-5 text-right tabular-nums select-none shrink-0 ${
                      active
                        ? 'text-light-on-primary-container dark:text-dark-on-primary-container font-medium'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {lineNum}
                  </span>
                  <code
                    className={`whitespace-pre ${
                      active
                        ? 'text-light-on-primary-container dark:text-dark-on-primary-container'
                        : 'text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    <SyntaxHighlightedLine code={lineText} isWarningLine={active} />
                  </code>
                </button>
              );
            })}
          </div>
        </section>

        {/* Pick the Right Fix */}
        <section aria-labelledby="fix-options-heading" className="flex flex-col gap-gutter-sm">
          <h2
            id="fix-options-heading"
            className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            Pick the replacement for Line {selectedLine}
          </h2>

          <div className="flex flex-col gap-gutter-sm" role="radiogroup" aria-label="Replacement options">
            {currentCase.fixOptions.map((opt) => {
              const active = selectedFixId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setSelectedFixId(opt.id);
                    setFeedback(null);
                  }}
                  className={`w-full text-left rounded-md bg-light-surface dark:bg-dark-surface p-gutter-md flex items-center justify-between gap-gutter-sm transition-colors ${
                    active
                      ? 'border-2 border-light-primary dark:border-dark-primary'
                      : 'border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
                  }`}
                >
                  <code className="font-code font-code-ligatures text-code-sm text-light-on-surface dark:text-dark-on-surface">
                    {opt.code}
                  </code>
                  <MaterialIcon
                    name={active ? 'radio_button_checked' : 'radio_button_unchecked'}
                    className={`text-[18px] shrink-0 ${
                      active
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* Constructive Feedback Area */}
        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-lg p-gutter-md flex items-center justify-between gap-gutter-sm ${
              feedback.type === 'success'
                ? 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container'
                : 'bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container'
            }`}
          >
            <div className="flex items-start gap-gutter-sm">
              <MaterialIcon
                name={feedback.type === 'success' ? 'check_circle' : 'lightbulb'}
                filled={feedback.type === 'success'}
                className="text-[18px] shrink-0 mt-0.5"
              />
              <p className="font-body text-body-sm text-pretty">{feedback.message}</p>
            </div>
            {feedback.type === 'success' && caseIdx < TRACEBACK_CASES.length - 1 && (
              <button
                type="button"
                onClick={() => loadCase(caseIdx + 1)}
                className="px-gutter-md py-gutter-xs rounded-sm bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-sm whitespace-nowrap shrink-0"
              >
                Next Case
              </button>
            )}
          </div>
        )}
      </main>

      {/* Bottom Action Bar */}
      <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md md:max-w-3xl z-30 bg-light-surface dark:bg-dark-surface border-t border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-md flex items-center gap-gutter-md">
        <button
          type="button"
          onClick={() =>
            setFeedback({
              type: 'hint',
              message: `Clue: ${currentCase.hint}`,
            })
          }
          className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-lg transition-colors duration-state-change hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary shrink-0"
        >
          <MaterialIcon name="lightbulb" className="text-[18px]" />
          <span>Hint</span>
        </button>

        <button
          type="button"
          onClick={handleVerifyFix}
          className="flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-colors duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
        >
          <MaterialIcon name="check_circle" className="text-[18px]" />
          <span>Verify Fix</span>
        </button>
      </footer>
    </div>
  );
};
