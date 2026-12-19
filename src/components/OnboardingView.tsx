import React, { useState } from 'react';
import { AppScreen } from '../types';
import { DIAGNOSTIC_CHALLENGES, SQUAD_MEMBERS } from '../data/pypulseData';
import { MaterialIcon } from './MaterialIcon';
import { SyntaxHighlightedLine } from './SyntaxHighlightedLine';

interface OnboardingViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigate: (screen: AppScreen) => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  isDark,
  onToggleTheme,
  onNavigate,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(3);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [goal, setGoal] = useState<'beginner' | 'basics'>('basics');

  // Diagnostic state (defaulting to step 2 of 3 "Sum the order totals" as in Stitch design)
  const [diagIndex, setDiagIndex] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<Record<number, string>>({
    1: '"normal"',
    2: 'price',
    3: 'return',
  });
  const [diagFeedback, setDiagFeedback] = useState<string | null>(null);

  const currentChallenge = DIAGNOSTIC_CHALLENGES[diagIndex];
  const activeOption =
    selectedOptions[currentChallenge.id] ?? currentChallenge.options[0];

  const handleOAuthContinue = (provider: string) => {
    setAuthMessage(`Connected with ${provider} as maya@example.dev`);
    window.setTimeout(() => setStep(2), 250);
  };

  const handleCheckDiagnostic = () => {
    const isCorrect = activeOption === currentChallenge.correctOption;
    if (!isCorrect) {
      setDiagFeedback(
        `Check the loop variable — try selecting ${currentChallenge.correctOption} so it matches the expected output.`
      );
      return;
    }

    if (diagIndex < DIAGNOSTIC_CHALLENGES.length - 1) {
      setDiagFeedback(null);
      setDiagIndex((prev) => prev + 1);
    } else {
      setDiagFeedback(null);
      setStep(4);
    }
  };

  const stepTabs: Array<{ num: 1 | 2 | 3 | 4; label: string }> = [
    { num: 1, label: '1. Account' },
    { num: 2, label: '2. Goal' },
    { num: 3, label: '3. Diagnostic' },
    { num: 4, label: '4. Study Squad' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background">
      {/* Minimal Onboarding Header */}
      <header className="sticky top-0 z-30 bg-light-background dark:bg-dark-background border-b border-light-outline-variant dark:border-dark-outline-variant px-gutter-lg sm:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={() => onNavigate('workspace')}
          className="flex items-center gap-gutter-sm shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md"
        >
          <div className="w-9 h-9 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
            <MaterialIcon name="terminal" className="text-[20px]" />
          </div>
          <span className="font-title text-title-md text-light-on-background dark:text-dark-on-background">
            PyPulse
          </span>
        </button>

        {/* 4-Step Wizard Navigation */}
        <nav aria-label="Onboarding steps" className="flex items-center gap-gutter-sm overflow-x-auto">
          {stepTabs.map((t) => {
            const active = step === t.num;
            return (
              <button
                key={t.num}
                type="button"
                aria-current={active ? 'step' : undefined}
                onClick={() => setStep(t.num)}
                className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border font-label text-label-sm tabular-nums whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-light-primary-container dark:bg-dark-primary-container border-light-primary dark:border-dark-primary text-light-on-primary-container dark:text-dark-on-primary-container'
                    : 'bg-light-surface dark:bg-dark-surface border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className="hidden sm:inline-flex items-center px-gutter-md py-gutter-xs rounded-md font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface whitespace-nowrap"
          >
            Back to Workspace
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to Clean Light Mode' : 'Switch to Midnight OLED Dark Mode'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary shrink-0"
          >
            <MaterialIcon name={isDark ? 'light_mode' : 'dark_mode'} className="text-[18px]" />
          </button>
        </div>
      </header>

      {/* Centered Onboarding Stage */}
      <main className="flex-1 px-gutter-lg sm:px-gutter-xl py-gutter-xl flex items-center justify-center">
        <div className="w-full max-w-xl">
          {/* STEP 1: Sign-Up */}
          {step === 1 && (
            <section className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                  Create your workspace
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Start writing Python in seconds—no GitHub account required.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => handleOAuthContinue('Google')}
                  className="px-gutter-lg py-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors"
                >
                  Continue with Google
                </button>
                <button
                  type="button"
                  onClick={() => handleOAuthContinue('Apple')}
                  className="px-gutter-lg py-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors"
                >
                  Continue with Apple
                </button>
              </div>

              {authMessage && (
                <div className="rounded-md bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container px-gutter-md py-gutter-sm font-body text-body-sm">
                  {authMessage}
                </div>
              )}

              <div className="flex flex-col gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                    Email
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="maya@example.dev"
                    className="rounded-md bg-light-surface-variant dark:bg-dark-surface-variant border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                    Password
                  </span>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="rounded-md bg-light-surface-variant dark:bg-dark-surface-variant border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full px-gutter-xl py-gutter-md rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 transition-opacity"
              >
                Create Account
              </button>
            </section>
          )}

          {/* STEP 2: Goal Selection */}
          {step === 2 && (
            <section className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                  Where are you starting from?
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  We&apos;ll tailor your first module and optional placement challenge.
                </p>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setGoal('beginner')}
                  className={`w-full text-left rounded-lg p-gutter-lg flex flex-col gap-gutter-xs transition-colors ${
                    goal === 'beginner'
                      ? 'bg-light-primary-container dark:bg-dark-primary-container border-2 border-light-primary dark:border-dark-primary'
                      : 'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
                  }`}
                >
                  <span
                    className={`font-title text-title-md ${
                      goal === 'beginner'
                        ? 'text-light-on-primary-container dark:text-dark-on-primary-container'
                        : 'text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    Complete Beginner
                  </span>
                  <span
                    className={`font-body text-body-sm ${
                      goal === 'beginner'
                        ? 'text-light-on-primary-container dark:text-dark-on-primary-container'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    Start cleanly at Module 1, Project 1 with guided syntax basics.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setGoal('basics')}
                  className={`w-full text-left rounded-lg p-gutter-lg flex flex-col gap-gutter-xs transition-colors ${
                    goal === 'basics'
                      ? 'bg-light-primary-container dark:bg-dark-primary-container border-2 border-light-primary dark:border-dark-primary'
                      : 'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
                  }`}
                >
                  <span
                    className={`font-title text-title-md ${
                      goal === 'basics'
                        ? 'text-light-on-primary-container dark:text-dark-on-primary-container'
                        : 'text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    Know Some Basics
                  </span>
                  <span
                    className={`font-body text-body-sm ${
                      goal === 'basics'
                        ? 'text-light-on-primary-container dark:text-dark-on-primary-container'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    Take 3 quick micro-challenges to unlock fast-track placement.
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => (goal === 'beginner' ? setStep(4) : setStep(3))}
                className="w-full px-gutter-xl py-gutter-md rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 transition-opacity"
              >
                {goal === 'beginner' ? 'Continue to Study Squad' : 'Continue to Diagnostic'}
              </button>
            </section>
          )}

          {/* STEP 3: Optional Diagnostic Challenge */}
          {step === 3 && (
            <section className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between gap-gutter-md flex-wrap">
                <div className="flex items-center gap-gutter-sm flex-wrap">
                  {DIAGNOSTIC_CHALLENGES.map((ch, idx) => {
                    const isCompleted = idx < diagIndex;
                    const isCurrent = idx === diagIndex;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          setDiagIndex(idx);
                          setDiagFeedback(null);
                        }}
                        className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-sm tabular-nums ${
                          isCompleted
                            ? 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container'
                            : isCurrent
                            ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                            : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {ch.label}
                      </button>
                    );
                  })}
                </div>
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  Optional · {diagIndex + 1}/{DIAGNOSTIC_CHALLENGES.length}
                </span>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                  {currentChallenge.title}
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  {currentChallenge.description}
                </p>
              </div>

              {/* Code Snippet */}
              <div className="rounded-lg bg-light-surface-variant dark:bg-dark-surface-variant border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg font-code font-code-ligatures text-code-md flex flex-col gap-gutter-xs overflow-x-auto">
                {currentChallenge.codeBeforeBlank.map((line, i) => (
                  <div key={line} className="flex gap-gutter-lg">
                    <span className="w-5 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums select-none">
                      {i + 1}
                    </span>
                    <code className="text-light-on-surface dark:text-dark-on-surface whitespace-pre">
                      <SyntaxHighlightedLine code={line} />
                    </code>
                  </div>
                ))}
                <div className="flex gap-gutter-lg">
                  <span className="w-5 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums select-none">
                    {currentChallenge.codeBeforeBlank.length + 1}
                  </span>
                  <code className="text-light-on-surface dark:text-dark-on-surface whitespace-pre">
                    <span>{currentChallenge.blankLinePrefix}</span>
                    <span className="px-gutter-sm py-gutter-xs rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-medium">
                      {activeOption}
                    </span>
                    <span>{currentChallenge.blankLineSuffix}</span>
                  </code>
                </div>
              </div>

              {/* Micro-challenge Choices */}
              <div className="grid grid-cols-3 gap-gutter-sm" role="radiogroup" aria-label="Code options">
                {currentChallenge.options.map((opt) => {
                  const active = activeOption === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setSelectedOptions((prev) => ({
                          ...prev,
                          [currentChallenge.id]: opt,
                        }));
                        setDiagFeedback(null);
                      }}
                      className={`px-gutter-md py-gutter-md rounded-md bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-code text-code-md text-center transition-colors ${
                        active
                          ? 'border-2 border-light-primary dark:border-dark-primary'
                          : 'border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {diagFeedback && (
                <div
                  role="status"
                  className="rounded-md bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container px-gutter-md py-gutter-sm font-body text-body-sm"
                >
                  {diagFeedback}
                </div>
              )}

              <div className="flex items-center justify-between gap-gutter-md pt-gutter-sm">
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-gutter-lg py-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors"
                >
                  Skip to Module 1
                </button>

                <button
                  type="button"
                  onClick={handleCheckDiagnostic}
                  className="px-gutter-xl py-gutter-md rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 transition-opacity"
                >
                  Check &amp; Continue
                </button>
              </div>
            </section>
          )}

          {/* STEP 4: Squad Assignment */}
          {step === 4 && (
            <section className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm">
                  Pro Trial · Squad Matched
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  Cohort #14
                </span>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                  Meet your Study Squad
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  You&apos;ve been matched with 4 learners starting this week at the same pace.
                </p>
              </div>

              <div className="rounded-lg bg-light-surface-variant dark:bg-dark-surface-variant p-gutter-lg flex items-center gap-gutter-md flex-wrap">
                <div className="flex items-center gap-gutter-sm">
                  {SQUAD_MEMBERS.map((member) => (
                    <div
                      key={member.id}
                      role="img"
                      aria-label={member.name}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-sm"
                    >
                      {member.initials}
                    </div>
                  ))}
                </div>
                <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                  Priya, Devon, Lucas &amp; Samira
                </span>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('workspace')}
                className="w-full px-gutter-xl py-gutter-md rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 transition-opacity"
              >
                Enter Web Workspace
              </button>
            </section>
          )}
        </div>
      </main>
    </div>
  );
};
