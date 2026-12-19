import React, { useState } from 'react';
import { AppScreen, ParsonsLine } from '../types';
import { PARSONS_DRILLS } from '../data/pypulseData';
import { MaterialIcon } from './MaterialIcon';
import { SyntaxHighlightedLine } from './SyntaxHighlightedLine';

interface ParsonsPracticeViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigate: (screen: AppScreen) => void;
  onAwardXp: (amount: number) => void;
}

interface WorkingBlock extends ParsonsLine {
  indent: number;
}

export const ParsonsPracticeView: React.FC<ParsonsPracticeViewProps> = ({
  isDark,
  onToggleTheme,
  onNavigate,
  onAwardXp,
}) => {
  // Default to drill 2 ("Filter Completed Tasks", 2 / 4) matching the Stitch screenshot
  const [drillIdx, setDrillIdx] = useState(1);
  const currentDrill = PARSONS_DRILLS[drillIdx];

  const [blocks, setBlocks] = useState<WorkingBlock[]>(() =>
    PARSONS_DRILLS[1].lines.map((l) => ({ ...l, indent: l.initialIndent }))
  );
  const [focusedBlockId, setFocusedBlockId] = useState<string>('p2-4');
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'hint' | 'success' | 'retry';
    message: string;
  } | null>(null);
  const [solvedIds, setSolvedIds] = useState<Set<string>>(new Set());

  const loadDrill = (nextIdx: number) => {
    const drill = PARSONS_DRILLS[nextIdx];
    setDrillIdx(nextIdx);
    setBlocks(drill.lines.map((l) => ({ ...l, indent: l.initialIndent })));
    setFocusedBlockId(drill.lines[Math.min(3, drill.lines.length - 1)].id);
    setFeedback(null);
  };

  const moveBlock = (id: string, dir: 'up' | 'down') => {
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === id);
      if (idx < 0) return prev;
      const targetIdx = dir === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      return copy;
    });
    setFocusedBlockId(id);
    setFeedback(null);
  };

  const adjustIndent = (id: string, delta: number) => {
    setBlocks((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, indent: Math.max(0, Math.min(3, b.indent + delta)) }
          : b
      )
    );
    setFocusedBlockId(id);
    setFeedback(null);
  };

  const handleDropOnBlock = (targetId: string) => {
    if (!draggedId || draggedId === targetId) return;
    setBlocks((prev) => {
      const fromIdx = prev.findIndex((b) => b.id === draggedId);
      const toIdx = prev.findIndex((b) => b.id === targetId);
      if (fromIdx < 0 || toIdx < 0) return prev;
      const copy = [...prev];
      const [item] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, item);
      return copy;
    });
    setFocusedBlockId(draggedId);
    setDraggedId(null);
    setFeedback(null);
  };

  const handleCheckSolution = () => {
    const allCorrect = blocks.every(
      (b, idx) => b.correctOrder === idx && b.correctIndent === b.indent
    );
    if (allCorrect) {
      const alreadySolved = solvedIds.has(currentDrill.id);
      if (!alreadySolved) {
        setSolvedIds((prev) => new Set(prev).add(currentDrill.id));
        onAwardXp(currentDrill.xpReward);
      }
      setFeedback({
        type: 'success',
        message: alreadySolved
          ? `All ${blocks.length} lines and indentations match! Ready for the next drill.`
          : `All ${blocks.length} lines and indentations match! +${currentDrill.xpReward} XP earned.`,
      });
    } else {
      setFeedback({
        type: 'retry',
        message:
          'Almost there! Check the indentation of your conditional block and make sure the return statement runs after the loop.',
      });
    }
  };

  const indentMarginClass = (indent: number) => {
    if (indent === 1) return 'ml-4';
    if (indent === 2) return 'ml-8';
    if (indent === 3) return 'ml-12';
    return 'ml-0';
  };

  const progressPercent = Math.round(((drillIdx + 1) / PARSONS_DRILLS.length) * 100);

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
              Parsons Problem
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {drillIdx + 1} / {PARSONS_DRILLS.length}
            </span>
          </div>
          <div
            className="w-full h-1.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Drill ${drillIdx + 1} of ${PARSONS_DRILLS.length}`}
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
            aria-label={`${currentDrill.xpReward} XP reward`}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm tabular-nums"
          >
            <MaterialIcon
              name="bolt"
              filled
              className="text-[15px] text-light-secondary dark:text-dark-secondary"
            />
            <span>+{currentDrill.xpReward} XP</span>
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

      {/* Main Focused Content */}
      <main className="flex-1 w-full max-w-md md:max-w-3xl mx-auto px-page-margin py-gutter-lg pb-28 flex flex-col gap-gutter-lg">
        {/* Practice Mode Switcher on larger screens / quick drill selector */}
        <div className="flex items-center justify-between gap-gutter-sm flex-wrap">
          <div className="flex items-center gap-gutter-xs">
            {PARSONS_DRILLS.map((d, idx) => (
              <button
                key={d.id}
                type="button"
                onClick={() => loadDrill(idx)}
                className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm tabular-nums transition-colors ${
                  idx === drillIdx
                    ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                    : 'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                Drill {idx + 1}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => onNavigate('traceback')}
              className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
            >
              Traceback Detective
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

        {/* Prompt Card */}
        <section aria-labelledby="parsons-prompt-heading">
          <article className="w-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <h1
              id="parsons-prompt-heading"
              className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface"
            >
              {currentDrill.title}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {currentDrill.prompt}
            </p>
          </article>
        </section>

        {/* Parsons Code Blocks Workspace */}
        <section aria-label="Code blocks to reorder and indent" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Drag or use arrows to reorder &amp; indent
            </span>
            <span className="font-code text-code-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              4-space indent
            </span>
          </div>

          <div
            className="rounded-lg bg-light-surface-variant dark:bg-dark-surface-variant border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
            role="list"
          >
            {blocks.map((block, index) => {
              const isFocused = focusedBlockId === block.id;
              return (
                <div
                  key={block.id}
                  draggable
                  onDragStart={() => setDraggedId(block.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDropOnBlock(block.id)}
                  onClick={() => setFocusedBlockId(block.id)}
                  className={`rounded-md bg-light-surface dark:bg-dark-surface p-gutter-md flex items-center justify-between gap-gutter-sm transition-all ${indentMarginClass(
                    block.indent
                  )} ${
                    isFocused
                      ? 'border-2 border-light-primary dark:border-dark-primary'
                      : 'border border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                  role="listitem"
                >
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <button
                      type="button"
                      className={`cursor-grab shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm ${
                        isFocused
                          ? 'text-light-primary dark:text-dark-primary'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                      aria-label={`Drag handle for line ${block.code}`}
                    >
                      <MaterialIcon name="drag_indicator" className="text-[18px]" />
                    </button>
                    <code className="font-code font-code-ligatures text-code-sm text-light-on-surface dark:text-dark-on-surface truncate">
                      <SyntaxHighlightedLine code={block.code} />
                    </code>
                  </div>

                  <div className="flex items-center gap-gutter-xs shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        adjustIndent(block.id, -1);
                      }}
                      disabled={block.indent === 0}
                      aria-label="Decrease indentation"
                      className="w-7 h-7 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center hover:text-light-on-surface dark:hover:text-dark-on-surface disabled:opacity-40"
                    >
                      <MaterialIcon name="format_indent_decrease" className="text-[15px]" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        adjustIndent(block.id, 1);
                      }}
                      disabled={block.indent >= 3}
                      aria-label="Increase indentation"
                      className={`w-7 h-7 rounded-sm flex items-center justify-center disabled:opacity-40 ${
                        isFocused
                          ? 'bg-light-primary-container dark:bg-dark-primary-container border border-light-primary dark:border-dark-primary text-light-on-primary-container dark:text-dark-on-primary-container'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      <MaterialIcon name="format_indent_increase" className="text-[15px]" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveBlock(block.id, 'up');
                      }}
                      disabled={index === 0}
                      aria-label="Move line up"
                      className="w-7 h-7 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center hover:text-light-on-surface dark:hover:text-dark-on-surface disabled:opacity-40"
                    >
                      <MaterialIcon name="arrow_upward" className="text-[15px]" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveBlock(block.id, 'down');
                      }}
                      disabled={index === blocks.length - 1}
                      aria-label="Move line down"
                      className="w-7 h-7 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center hover:text-light-on-surface dark:hover:text-dark-on-surface disabled:opacity-40"
                    >
                      <MaterialIcon name="arrow_downward" className="text-[15px]" />
                    </button>
                  </div>
                </div>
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
            {feedback.type === 'success' && drillIdx < PARSONS_DRILLS.length - 1 && (
              <button
                type="button"
                onClick={() => loadDrill(drillIdx + 1)}
                className="px-gutter-md py-gutter-xs rounded-sm bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-sm whitespace-nowrap shrink-0"
              >
                Next Drill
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
              message: `Clue: ${currentDrill.hint}`,
            })
          }
          className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-lg transition-colors duration-state-change hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary shrink-0"
        >
          <MaterialIcon name="lightbulb" className="text-[18px]" />
          <span>Hint</span>
        </button>

        <button
          type="button"
          onClick={handleCheckSolution}
          className="flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-colors duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
        >
          <MaterialIcon name="check_circle" className="text-[18px]" />
          <span>Check Solution</span>
        </button>
      </footer>
    </div>
  );
};
