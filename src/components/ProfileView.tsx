import React, { useState } from 'react';
import {
  AppScreen,
  CurriculumModule,
  SubscriptionTier,
  ThemePreference,
} from '../types';
import { CompanionShell } from './CompanionShell';
import { MaterialIcon } from './MaterialIcon';

interface ProfileViewProps {
  isDark: boolean;
  themePreference: ThemePreference;
  onChangeThemePreference: (pref: ThemePreference) => void;
  onToggleTheme: () => void;
  onNavigate: (screen: AppScreen) => void;
  dailyXp: number;
  dailyGoalXp: number;
  streakDays: number;
  tier: SubscriptionTier;
  onChangeTier: (tier: SubscriptionTier) => Promise<void>;
  activeModule: CurriculumModule;
  onDeleteAccount: () => Promise<void>;
}

const THEME_OPTIONS: Array<{ value: ThemePreference; label: string; icon: string }> = [
  { value: 'system', label: 'System Auto', icon: 'contrast' },
  { value: 'light', label: 'Clean Light', icon: 'light_mode' },
  { value: 'dark', label: 'Midnight OLED', icon: 'dark_mode' },
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  isDark,
  themePreference,
  onChangeThemePreference,
  onToggleTheme,
  onNavigate,
  dailyXp,
  dailyGoalXp,
  streakDays,
  tier,
  onChangeTier,
  activeModule,
  onDeleteAccount,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [accountNotice, setAccountNotice] = useState<string | null>(null);

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await onDeleteAccount();
      setConfirmDelete(false);
      setAccountNotice('Workspace snapshots, streak logs, and account state have been reset.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <CompanionShell
      activeTab="profile"
      isDark={isDark}
      onToggleTheme={onToggleTheme}
      onNavigate={onNavigate}
      streakDays={streakDays}
      moduleSubtitle={`${activeModule.moduleLabel.split(':')[0]} · ${activeModule.projectTitle}`}
    >
      <div className="max-w-2xl mx-auto flex flex-col gap-gutter-lg">
        <article className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex items-center justify-between gap-gutter-md flex-wrap">
          <div className="flex items-center gap-gutter-md">
            <div className="w-12 h-12 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center font-title text-title-md">
              MY
            </div>
            <div className="flex flex-col">
              <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Maya Lin
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Cohort #14 · {activeModule.moduleLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('onboarding')}
            className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:opacity-90"
          >
            Placement Setup
          </button>
        </article>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <div className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Daily XP
            </span>
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {dailyXp} / {dailyGoalXp}
            </span>
          </div>
          <div className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Active Streak
            </span>
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {streakDays} days
            </span>
          </div>
          <div className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Active Project
            </span>
            <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              {activeModule.projectTitle}
            </span>
          </div>
        </div>

        {/* FR-6: 3-Way Appearance Selector */}
        <article className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Appearance
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Sync automatically with your OS or lock Clean Light or Midnight OLED Dark Mode.
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label="Theme preference"
            className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm"
          >
            {THEME_OPTIONS.map((opt) => {
              const selected = themePreference === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChangeThemePreference(opt.value)}
                  className={`inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md border font-label text-label-sm transition-colors ${
                    selected
                      ? 'bg-light-primary-container dark:bg-dark-primary-container border-light-primary dark:border-dark-primary text-light-on-primary-container dark:text-dark-on-primary-container'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  <MaterialIcon name={opt.icon} className="text-[16px]" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </article>

        {/* FR-3 & FR-4: Plan Tier Switcher */}
        <article className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Membership &amp; AI Mentor Quota
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Free tier includes 5 Socratic Mentor hints per day. Pro unlocks unlimited AI hints and full Study Squad coaching.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={() => void onChangeTier('free')}
              className={`p-gutter-md rounded-md border text-left flex flex-col gap-gutter-xs transition-colors ${
                tier === 'free'
                  ? 'bg-light-primary-container dark:bg-dark-primary-container border-light-primary dark:border-dark-primary text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              <span className="font-label text-label-lg">Free Plan</span>
              <span className="font-body text-body-sm opacity-85">5 daily AI Mentor hints</span>
            </button>
            <button
              type="button"
              onClick={() => void onChangeTier('pro')}
              className={`p-gutter-md rounded-md border text-left flex flex-col gap-gutter-xs transition-colors ${
                tier === 'pro'
                  ? 'bg-light-primary-container dark:bg-dark-primary-container border-light-primary dark:border-dark-primary text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              <span className="font-label text-label-lg">Pro Plan · $8/mo</span>
              <span className="font-body text-body-sm opacity-85">Unlimited hints &amp; Squad access</span>
            </button>
          </div>
        </article>

        {/* Security Blueprint §6: Self-Service Account & Workspace Reset */}
        <article className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Data &amp; Privacy
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Purge all cloud snapshots, reset workspace files to defaults, and clear activity history.
            </p>
          </div>

          {accountNotice && (
            <div
              role="status"
              className="rounded-md bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container px-gutter-md py-gutter-sm font-body text-body-sm"
            >
              {accountNotice}
            </div>
          )}

          {confirmDelete ? (
            <div className="flex items-center gap-gutter-sm flex-wrap">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void handleConfirmDelete()}
                className="px-gutter-md py-gutter-sm rounded-md bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-label-sm disabled:opacity-50"
              >
                {isDeleting ? 'Purging...' : 'Confirm Delete & Reset'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-sm"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAccountNotice(null);
                setConfirmDelete(true);
              }}
              className="self-start px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-light-error dark:text-dark-error font-label text-label-sm hover:bg-light-error-container dark:hover:bg-dark-error-container transition-colors"
            >
              Delete Account &amp; Purge Snapshots
            </button>
          )}
        </article>
      </div>
    </CompanionShell>
  );
};
