import React from 'react';
import { AppScreen, SquadPost } from '../types';
import { SQUAD_MEMBERS } from '../data/pypulseData';
import { CompanionShell } from './CompanionShell';
import { MaterialIcon } from './MaterialIcon';

interface CompanionHomeViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigate: (screen: AppScreen) => void;
  dailyXp: number;
  dailyGoalXp: number;
  streakDays: number;
  testsPassed: number;
  testsTotal: number;
  moduleSubtitle?: string;
  projectTitle?: string;
  latestSquadPost?: SquadPost;
  onToggleReaction: (postId: string, kind: 'up' | 'celebrate') => void;
}

export const CompanionHomeView: React.FC<CompanionHomeViewProps> = ({
  isDark,
  onToggleTheme,
  onNavigate,
  dailyXp,
  dailyGoalXp,
  streakDays,
  testsPassed,
  testsTotal,
  moduleSubtitle,
  projectTitle = 'Task Tracker API',
  latestSquadPost,
  onToggleReaction,
}) => {
  const remainingXp = Math.max(0, dailyGoalXp - dailyXp);
  const progressRatio = Math.min(1, dailyXp / dailyGoalXp);
  const circumference = 2 * Math.PI * 33; // ~207.35
  const dashOffset = circumference * (1 - progressRatio);
  const percent = Math.round(progressRatio * 100);

  return (
    <CompanionShell
      activeTab="home"
      isDark={isDark}
      onToggleTheme={onToggleTheme}
      onNavigate={onNavigate}
      streakDays={streakDays}
      moduleSubtitle={moduleSubtitle}
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-section">
        {/* Left/Main Column: Daily XP + Practice Modes */}
        <div className="md:col-span-7 flex flex-col gap-section">
          {/* Daily XP Ring & 5-Minute Practice Hero Card */}
          <section aria-labelledby="daily-practice-heading">
            <article className="w-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs flex-1 min-w-0">
                  <div className="flex items-center gap-gutter-sm flex-wrap">
                    <span
                      role="status"
                      className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-sm tabular-nums shrink-0"
                    >
                      <MaterialIcon name="check_circle" filled className="text-[14px]" />
                      <span>
                        pytest {testsPassed}/{testsTotal}
                      </span>
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      14m ago
                    </span>
                  </div>
                  <h1
                    id="daily-practice-heading"
                    className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface pt-gutter-xs"
                  >
                    Daily Practice
                  </h1>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    {remainingXp > 0
                      ? `${remainingXp} XP left to hit today's ${dailyGoalXp} XP goal.`
                      : `Daily ${dailyGoalXp} XP goal complete! Keep building momentum.`}
                  </p>
                </div>

                {/* XP Progress Ring */}
                <div
                  className="relative w-20 h-20 shrink-0 flex items-center justify-center"
                  role="img"
                  aria-label={`${dailyXp} of ${dailyGoalXp} XP earned today, ${percent} percent`}
                >
                  <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                    <circle
                      cx="40"
                      cy="40"
                      r="33"
                      fill="none"
                      strokeWidth="7"
                      className="stroke-light-surface-container-high dark:stroke-dark-surface-container-high"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="33"
                      fill="none"
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={circumference.toFixed(2)}
                      strokeDashoffset={dashOffset.toFixed(2)}
                      className="stroke-light-primary dark:stroke-dark-primary transition-all duration-progress-fill ease-progress-fill"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface tabular-nums leading-none">
                      {dailyXp}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums leading-tight">
                      XP
                    </span>
                  </div>
                </div>
              </div>

              <footer>
                <button
                  type="button"
                  onClick={() => onNavigate('parsons')}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-colors duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2"
                >
                  <MaterialIcon name="play_arrow" filled className="text-[20px]" />
                  <span>Start 5-Min Practice</span>
                </button>
              </footer>
            </article>
          </section>

          {/* Quick Practice Modes */}
          <section aria-labelledby="practice-modes-heading" className="flex flex-col gap-gutter-md">
            <div className="flex items-baseline justify-between">
              <h2
                id="practice-modes-heading"
                className="font-title text-title-md text-light-on-background dark:text-dark-on-background"
              >
                Practice Modes
              </h2>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                3 modes
              </span>
            </div>

            <div className="grid grid-cols-1 gap-gutter-sm">
              {/* Mode 1: Parsons Problems */}
              <button
                type="button"
                onClick={() => onNavigate('parsons')}
                className="w-full text-left rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md transition-colors duration-state-change hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <div className="w-10 h-10 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
                    <MaterialIcon name="drag_indicator" className="text-[20px]" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <h3 className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                      Parsons Problems
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Reorder scrambled Python indentation
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-gutter-xs shrink-0">
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    4 drills
                  </span>
                  <MaterialIcon
                    name="chevron_right"
                    className="text-light-on-surface-variant dark:text-dark-on-surface-variant text-[20px]"
                  />
                </div>
              </button>

              {/* Mode 2: Traceback Detective */}
              <button
                type="button"
                onClick={() => onNavigate('traceback')}
                className="w-full text-left rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md transition-colors duration-state-change hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <div className="w-10 h-10 rounded-md bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container flex items-center justify-center shrink-0">
                    <MaterialIcon name="bug_report" className="text-[20px]" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <h3 className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                      Traceback Detective
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Tap the buggy line &amp; pick the fix
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-gutter-xs shrink-0">
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    3 clues
                  </span>
                  <MaterialIcon
                    name="chevron_right"
                    className="text-light-on-surface-variant dark:text-dark-on-surface-variant text-[20px]"
                  />
                </div>
              </button>

              {/* Mode 3: Concept Flashcards */}
              <button
                type="button"
                onClick={() => onNavigate('flashcards')}
                className="w-full text-left rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md transition-colors duration-state-change hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <div className="w-10 h-10 rounded-md bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container flex items-center justify-center shrink-0">
                    <MaterialIcon name="style" className="text-[20px]" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <h3 className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                      Concept Flashcards
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Syntax, HTTP codes &amp; FastAPI
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-gutter-xs shrink-0">
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    12 due
                  </span>
                  <MaterialIcon
                    name="chevron_right"
                    className="text-light-on-surface-variant dark:text-dark-on-surface-variant text-[20px]"
                  />
                </div>
              </button>
            </div>
          </section>
        </div>

        {/* Right Column: Study Squad Activity Pulse */}
        <div className="md:col-span-5 flex flex-col gap-section">
          <section aria-labelledby="squad-pulse-heading" className="flex flex-col gap-gutter-md">
            <div className="flex items-baseline justify-between">
              <h2
                id="squad-pulse-heading"
                className="font-title text-title-md text-light-on-background dark:text-dark-on-background"
              >
                Study Squad Pulse
              </h2>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Cohort #14 · 4/5 active
              </span>
            </div>

            <article className="w-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
              {latestSquadPost ? (
                <>
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      {SQUAD_MEMBERS.map((member) => (
                        <div key={member.id} className="relative">
                          <div
                            role="img"
                            aria-label={member.name}
                            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-sm"
                          >
                            {member.initials}
                          </div>
                          {member.online && (
                            <span
                              role="status"
                              aria-label={`${member.name} active`}
                              className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-light-success dark:bg-dark-success ring-2 ring-light-surface dark:ring-dark-surface"
                            />
                          )}
                        </div>
                      ))}
                    </div>

                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {latestSquadPost.timeAgo}
                    </span>
                  </div>

                  {/* Latest Squad Update */}
                  <div className="rounded-md bg-light-surface-variant dark:bg-dark-surface-variant p-gutter-md flex flex-col gap-gutter-xs">
                    <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface text-pretty">
                      <strong className="font-semibold">{latestSquadPost.author.split(' ')[0]}</strong>{' '}
                      {latestSquadPost.id === 'post-1' ? (
                        <>
                          passed all{' '}
                          <code className="font-code text-code-sm text-light-primary dark:text-dark-primary">
                            pytest
                          </code>{' '}
                          checks on <code className="font-code text-code-sm">GET /items</code> after
                          fixing a <code className="font-code text-code-sm">422</code> schema mismatch.
                        </>
                      ) : (
                        latestSquadPost.body
                      )}
                    </p>
                  </div>

                  {/* Encouraging Reactions & Check-In */}
                  <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
                    <div className="flex items-center gap-gutter-sm">
                      <button
                        type="button"
                        aria-pressed={Boolean(latestSquadPost.userReactedUp)}
                        onClick={() => onToggleReaction(latestSquadPost.id, 'up')}
                        className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border font-label text-label-sm tabular-nums transition-colors duration-state-change hover:bg-light-primary-container dark:hover:bg-dark-primary-container ${
                          latestSquadPost.userReactedUp
                            ? 'border-light-primary dark:border-dark-primary text-light-on-primary-container dark:text-dark-on-primary-container'
                            : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        <MaterialIcon
                          name="thumb_up"
                          className="text-[16px] text-light-primary dark:text-dark-primary"
                        />
                        <span>{latestSquadPost.thumbsUp}</span>
                      </button>

                      <button
                        type="button"
                        aria-pressed={Boolean(latestSquadPost.userReactedCelebrate)}
                        onClick={() => onToggleReaction(latestSquadPost.id, 'celebrate')}
                        className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border font-label text-label-sm tabular-nums transition-colors duration-state-change hover:bg-light-secondary-container dark:hover:bg-dark-secondary-container ${
                          latestSquadPost.userReactedCelebrate
                            ? 'border-light-primary dark:border-dark-primary text-light-on-surface dark:text-dark-on-surface'
                            : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        <MaterialIcon
                          name="celebration"
                          className="text-[16px] text-light-secondary dark:text-dark-secondary"
                        />
                        <span>{latestSquadPost.celebrate}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate('squad')}
                      className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-sm transition-colors duration-state-change hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                    >
                      <MaterialIcon name="chat_bubble_outline" className="text-[16px]" />
                      <span>Check In</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Share a progress note with Cohort #14.
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('squad')}
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-sm"
                  >
                    <span>Check In</span>
                  </button>
                </div>
              )}
            </article>
          </section>

          {/* Desktop Quick Jump to Workspace */}
          <section className="hidden md:flex flex-col gap-gutter-sm rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg">
            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Continue {projectTitle}
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Pick up where you left off inside the full 3-pane Python &amp; FastAPI workspace.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className="mt-gutter-xs inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:opacity-90 transition-opacity"
            >
              <MaterialIcon name="terminal" className="text-[18px]" />
              <span>Open Desktop IDE</span>
            </button>
          </section>
        </div>
      </div>
    </CompanionShell>
  );
};
