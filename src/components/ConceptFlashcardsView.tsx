import React, { useState } from 'react';
import { AppScreen } from '../types';
import { FLASHCARDS_DECK } from '../data/pypulseData';
import { MaterialIcon } from './MaterialIcon';

interface ConceptFlashcardsViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigate: (screen: AppScreen) => void;
  onAwardXp: (amount: number) => void;
}

export const ConceptFlashcardsView: React.FC<ConceptFlashcardsViewProps> = ({
  isDark,
  onToggleTheme,
  onNavigate,
  onAwardXp,
}) => {
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(3); // Displays 4 / 12 initially to match design

  const card = FLASHCARDS_DECK[cardIdx];
  const displayStep = ((reviewedCount) % FLASHCARDS_DECK.length) + 1;
  const progressPercent = Math.round((displayStep / FLASHCARDS_DECK.length) * 100);

  const handleRate = (rating: 'again' | 'good' | 'easy') => {
    if (rating === 'good' || rating === 'easy') {
      onAwardXp(5);
    }
    setCardIdx((prev) => (prev + 1) % FLASHCARDS_DECK.length);
    setReviewedCount((prev) => prev + 1);
    setFlipped(false);
  };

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

        {/* Deck Progress */}
        <div className="flex-1 max-w-md flex flex-col gap-gutter-xs min-w-0">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-background dark:text-dark-on-background">
              Flashcards
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {displayStep} / {FLASHCARDS_DECK.length}
            </span>
          </div>
          <div
            className="w-full h-1.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Card ${displayStep} of ${FLASHCARDS_DECK.length}`}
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
            aria-label="15 XP reward"
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm tabular-nums"
          >
            <MaterialIcon
              name="bolt"
              filled
              className="text-[15px] text-light-secondary dark:text-dark-secondary"
            />
            <span>+15 XP</span>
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

      {/* Main Flashcard Stage */}
      <main className="flex-1 w-full max-w-md md:max-w-2xl mx-auto px-page-margin py-gutter-xl pb-28 flex flex-col justify-center gap-gutter-lg">
        <div className="flex items-center justify-between">
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Spaced-repetition deck
          </span>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => onNavigate('parsons')}
              className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
            >
              Parsons
            </button>
            <span className="text-light-outline dark:text-dark-outline" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={() => onNavigate('traceback')}
              className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
            >
              Traceback
            </button>
          </div>
        </div>

        <section aria-label="Spaced-repetition flashcard">
          <button
            type="button"
            aria-pressed={flipped}
            aria-label={`Flashcard: ${card.title}. Tap to flip and reveal answer.`}
            onClick={() => setFlipped((f) => !f)}
            className="w-full text-left rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl min-h-[340px] flex flex-col justify-between gap-gutter-xl transition-colors duration-state-change hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            {/* Card Top Meta */}
            <div className="flex items-center justify-between gap-gutter-sm w-full">
              <span className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-sm">
                {card.topic}
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {flipped ? 'Answer' : 'Question'}
              </span>
            </div>

            {!flipped ? (
              <div className="flex flex-col gap-gutter-md">
                <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                  {card.title}
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  {card.prompt}
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-gutter-md">
                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                  {card.answer}
                </p>
                <div className="rounded-md bg-light-surface-variant dark:bg-dark-surface-variant p-gutter-md overflow-x-auto">
                  <code className="font-code font-code-ligatures text-code-sm text-light-on-surface dark:text-dark-on-surface whitespace-pre">
                    {card.code}
                  </code>
                </div>
              </div>
            )}

            {/* Flip Prompt */}
            <div className="w-full flex items-center justify-center gap-gutter-xs pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <MaterialIcon name="flip" className="text-[18px]" />
              <span className="font-label text-label-sm">
                {flipped ? 'Tap card to view question' : 'Tap card to reveal answer'}
              </span>
            </div>
          </button>
        </section>
      </main>

      {/* Spaced-Repetition Rating Footer */}
      <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md md:max-w-2xl z-30 bg-light-surface dark:bg-dark-surface border-t border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-md grid grid-cols-3 gap-gutter-sm">
        <button
          type="button"
          onClick={() => handleRate('again')}
          className="rounded-md bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container py-gutter-sm px-gutter-md flex flex-col items-center justify-center transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span className="font-label text-label-lg">Again</span>
          <span className="font-label text-label-sm tabular-nums">&lt; 1m</span>
        </button>

        <button
          type="button"
          onClick={() => handleRate('good')}
          className="rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container py-gutter-sm px-gutter-md flex flex-col items-center justify-center transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span className="font-label text-label-lg">Good</span>
          <span className="font-label text-label-sm tabular-nums">1d</span>
        </button>

        <button
          type="button"
          onClick={() => handleRate('easy')}
          className="rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary py-gutter-sm px-gutter-md flex flex-col items-center justify-center transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span className="font-label text-label-lg">Easy</span>
          <span className="font-label text-label-sm tabular-nums">4d</span>
        </button>
      </footer>
    </div>
  );
};
