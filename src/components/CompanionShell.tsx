import React from 'react';
import { AppScreen } from '../types';
import { MaterialIcon } from './MaterialIcon';

interface CompanionShellProps {
  activeTab: 'home' | 'practice' | 'squad' | 'profile';
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigate: (screen: AppScreen) => void;
  streakDays: number;
  moduleSubtitle?: string;
  children: React.ReactNode;
}

export const CompanionShell: React.FC<CompanionShellProps> = ({
  activeTab,
  isDark,
  onToggleTheme,
  onNavigate,
  streakDays,
  moduleSubtitle = 'Module 3 · FastAPI',
  children,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background relative">
      {/* Top App Header */}
      <header className="sticky top-0 z-30 bg-light-background dark:bg-dark-background border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin md:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            aria-label="Open Web Desktop Workspace"
            className="w-9 h-9 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity"
          >
            <MaterialIcon name="terminal" className="text-[20px]" />
          </button>
          <div className="flex flex-col min-w-0">
            <span className="font-title text-title-md text-light-on-background dark:text-dark-on-background leading-tight whitespace-nowrap">
              PyPulse
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-tight whitespace-nowrap">
              {moduleSubtitle}
            </span>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav aria-label="Primary sections" className="hidden md:flex items-center gap-gutter-lg">
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className="text-label-lg font-label text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface py-1 transition-colors whitespace-nowrap shrink-0"
          >
            Workspace
          </button>
          <button
            type="button"
            onClick={() => onNavigate('companion')}
            className={`text-label-lg font-label py-1 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'home'
                ? 'text-light-primary dark:text-dark-primary border-b-2 border-light-primary dark:border-dark-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            Companion
          </button>
          <button
            type="button"
            onClick={() => onNavigate('parsons')}
            className={`text-label-lg font-label py-1 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'practice'
                ? 'text-light-primary dark:text-dark-primary border-b-2 border-light-primary dark:border-dark-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            Practice
          </button>
          <button
            type="button"
            onClick={() => onNavigate('squad')}
            className={`text-label-lg font-label py-1 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'squad'
                ? 'text-light-primary dark:text-dark-primary border-b-2 border-light-primary dark:border-dark-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            Squad
          </button>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className={`text-label-lg font-label py-1 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'profile'
                ? 'text-light-primary dark:text-dark-primary border-b-2 border-light-primary dark:border-dark-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            Profile
          </button>
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className="hidden sm:inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high whitespace-nowrap shrink-0"
          >
            <MaterialIcon name="code" className="text-[16px]" />
            <span>Open IDE</span>
          </button>

          <span
            role="status"
            aria-label={`${streakDays} day streak`}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm tabular-nums whitespace-nowrap shrink-0"
          >
            <MaterialIcon
              name="local_fire_department"
              filled
              className="text-[16px] text-light-secondary dark:text-dark-secondary"
            />
            <span>{streakDays}d</span>
          </span>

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

      {/* Main Content */}
      <main className="flex-1 w-full max-w-md md:max-w-5xl mx-auto px-page-margin md:px-gutter-xl py-gutter-lg pb-24 md:pb-12">
        {children}
      </main>

      {/* Mobile Bottom Navigation Shell */}
      <nav
        aria-label="Primary navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface dark:bg-dark-surface border-t border-light-outline-variant dark:border-dark-outline-variant px-gutter-lg py-gutter-sm grid grid-cols-4 gap-gutter-xs"
      >
        <button
          type="button"
          onClick={() => onNavigate('companion')}
          aria-current={activeTab === 'home' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs rounded-md transition-colors duration-state-change ${
            activeTab === 'home'
              ? 'text-light-primary dark:text-dark-primary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
          }`}
        >
          <MaterialIcon name="home" filled={activeTab === 'home'} className="text-[22px]" />
          <span className="font-label text-label-sm">Home</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('parsons')}
          aria-current={activeTab === 'practice' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs rounded-md transition-colors duration-state-change ${
            activeTab === 'practice'
              ? 'text-light-primary dark:text-dark-primary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
          }`}
        >
          <MaterialIcon
            name="code_blocks"
            filled={activeTab === 'practice'}
            className="text-[22px]"
          />
          <span className="font-label text-label-sm">Practice</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('squad')}
          aria-current={activeTab === 'squad' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs rounded-md transition-colors duration-state-change ${
            activeTab === 'squad'
              ? 'text-light-primary dark:text-dark-primary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
          }`}
        >
          <MaterialIcon name="groups" filled={activeTab === 'squad'} className="text-[22px]" />
          <span className="font-label text-label-sm">Squad</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          aria-current={activeTab === 'profile' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs rounded-md transition-colors duration-state-change ${
            activeTab === 'profile'
              ? 'text-light-primary dark:text-dark-primary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
          }`}
        >
          <MaterialIcon name="person" filled={activeTab === 'profile'} className="text-[22px]" />
          <span className="font-label text-label-sm">Profile</span>
        </button>
      </nav>
    </div>
  );
};
