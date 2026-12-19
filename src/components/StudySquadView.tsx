import React, { useState } from 'react';
import { AppScreen, SquadPost } from '../types';
import { CompanionShell } from './CompanionShell';
import { MaterialIcon } from './MaterialIcon';

interface StudySquadViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigate: (screen: AppScreen) => void;
  streakDays: number;
  moduleSubtitle?: string;
  posts: SquadPost[];
  onAddPost: (text: string) => Promise<{ ok: boolean; error?: string }>;
  onToggleReaction: (postId: string, kind: 'up' | 'celebrate') => void;
  onReportPost: (postId: string) => Promise<void>;
}

export const StudySquadView: React.FC<StudySquadViewProps> = ({
  isDark,
  onToggleTheme,
  onNavigate,
  streakDays,
  moduleSubtitle,
  posts,
  onAddPost,
  onToggleReaction,
  onReportPost,
}) => {
  const [input, setInput] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [moderationError, setModerationError] = useState<string | null>(null);
  const [confirmReportId, setConfirmReportId] = useState<string | null>(null);
  const [reportBanner, setReportBanner] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isPosting) return;

    setIsPosting(true);
    setModerationError(null);
    setReportBanner(null);
    try {
      const res = await onAddPost(trimmed);
      if (res.ok) {
        setInput('');
      } else {
        setModerationError(
          res.error || 'Message held by automated safety filter. Keep check-ins encouraging.'
        );
      }
    } finally {
      setIsPosting(false);
    }
  };

  const handleConfirmReport = async (postId: string) => {
    await onReportPost(postId);
    setConfirmReportId(null);
    setReportBanner('Message reported to moderation and hidden from your feed.');
  };

  return (
    <CompanionShell
      activeTab="squad"
      isDark={isDark}
      onToggleTheme={onToggleTheme}
      onNavigate={onNavigate}
      streakDays={streakDays}
      moduleSubtitle={moduleSubtitle}
    >
      <div className="max-w-2xl mx-auto flex flex-col gap-gutter-lg">
        {/* Cohort Header & Check-In Composer */}
        <section aria-labelledby="squad-heading" className="flex flex-col gap-gutter-md">
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <h1
              id="squad-heading"
              className="font-headline text-headline-md text-light-on-background dark:text-dark-on-background"
            >
              Study Squad · #14
            </h1>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              4 / 5 active
            </span>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
          >
            <label htmlFor="checkin-input" className="sr-only">
              Share a quick win or progress note with your squad
            </label>
            <input
              id="checkin-input"
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (moderationError) setModerationError(null);
              }}
              placeholder="Share a win or ask your squad..."
              className="w-full rounded-md bg-light-surface-variant dark:bg-dark-surface-variant border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />

            {moderationError && (
              <div
                role="alert"
                className="rounded-md bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container px-gutter-md py-gutter-sm font-body text-body-sm flex items-start gap-gutter-xs"
              >
                <MaterialIcon name="gpp_maybe" className="text-[18px] shrink-0 mt-0.5" />
                <span>{moderationError}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Week 3 · Automated Safety Filter On
              </span>
              <button
                type="submit"
                disabled={isPosting || !input.trim()}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                {isPosting ? 'Checking...' : 'Post Check-In'}
              </button>
            </div>
          </form>

          {reportBanner && (
            <div
              role="status"
              className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface flex items-center justify-between gap-gutter-sm"
            >
              <span>{reportBanner}</span>
              <button
                type="button"
                onClick={() => setReportBanner(null)}
                className="font-label text-label-sm text-light-primary dark:text-dark-primary"
              >
                Dismiss
              </button>
            </div>
          )}
        </section>

        {/* Squad Check-In Feed */}
        <section aria-label="Squad updates" className="flex flex-col gap-gutter-md">
          {posts.length === 0 ? (
            <div className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl text-center font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No updates visible right now. Share a progress note above to kick off today&apos;s thread.
            </div>
          ) : (
            posts.map((post) => (
              <article
                key={post.id}
                className="w-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <div className="relative">
                      <div
                        role="img"
                        aria-label={post.author}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-sm"
                      >
                        {post.initials}
                      </div>
                      {post.online && (
                        <span
                          role="status"
                          aria-label="Online"
                          className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-light-success dark:bg-dark-success ring-2 ring-light-surface dark:ring-dark-surface"
                        />
                      )}
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-gutter-xs">
                        <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                          {post.author}
                        </span>
                        {post.messageType === 'milestone_event' && (
                          <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                            · Milestone
                          </span>
                        )}
                      </div>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {post.timeAgo}
                      </span>
                    </div>
                  </div>

                  {post.badge && (
                    <span
                      role="status"
                      className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-sm tabular-nums"
                    >
                      <MaterialIcon name="check_circle" filled className="text-[14px]" />
                      <span>{post.badge}</span>
                    </span>
                  )}
                </div>

                <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface text-pretty">
                  {post.body}
                </p>

                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <button
                      type="button"
                      aria-pressed={Boolean(post.userReactedUp)}
                      onClick={() => onToggleReaction(post.id, 'up')}
                      className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border font-label text-label-sm tabular-nums transition-colors ${
                        post.userReactedUp
                          ? 'border-light-primary dark:border-dark-primary text-light-on-primary-container dark:text-dark-on-primary-container'
                          : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      <MaterialIcon
                        name="thumb_up"
                        className="text-[16px] text-light-primary dark:text-dark-primary"
                      />
                      <span>{post.thumbsUp}</span>
                    </button>

                    <button
                      type="button"
                      aria-pressed={Boolean(post.userReactedCelebrate)}
                      onClick={() => onToggleReaction(post.id, 'celebrate')}
                      className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border font-label text-label-sm tabular-nums transition-colors ${
                        post.userReactedCelebrate
                          ? 'border-light-primary dark:border-dark-primary text-light-on-surface dark:text-dark-on-surface'
                          : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      <MaterialIcon
                        name="celebration"
                        className="text-[16px] text-light-secondary dark:text-dark-secondary"
                      />
                      <span>{post.celebrate}</span>
                    </button>
                  </div>

                  {confirmReportId === post.id ? (
                    <div className="flex items-center gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => void handleConfirmReport(post.id)}
                        className="px-gutter-sm py-gutter-xs rounded-sm bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-label-sm"
                      >
                        Hide &amp; Report
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReportId(null)}
                        className="px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmReportId(post.id)}
                      aria-label={`Report message from ${post.author}`}
                      className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error font-label text-label-sm transition-colors"
                    >
                      <MaterialIcon name="flag" className="text-[15px]" />
                      <span>Report</span>
                    </button>
                  )}
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </CompanionShell>
  );
};
