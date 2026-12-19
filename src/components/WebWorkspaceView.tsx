import React, { useEffect, useRef, useState } from 'react';
import {
  AppScreen,
  CodeFontChoice,
  CodeSnapshot,
  CurriculumModule,
  MentorMessage,
  ProjectFileName,
  SubscriptionTier,
  VerifyResult,
} from '../types';
import { MaterialIcon } from './MaterialIcon';
import { SyntaxHighlightedLine } from './SyntaxHighlightedLine';

interface WebWorkspaceViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigate: (screen: AppScreen) => void;
  streakDays: number;
  tier: SubscriptionTier;
  onChangeTier: (tier: SubscriptionTier) => Promise<void>;
  dailyHintsUsed: number;
  dailyHintsLimit: number;
  modules: CurriculumModule[];
  activeModule: CurriculumModule;
  onSwitchModule: (slug: string) => Promise<void>;
  files: Record<ProjectFileName, string>;
  onChangeFile: (file: ProjectFileName, content: string) => void;
  snapshots: CodeSnapshot[];
  onRestoreSnapshot: (snapshotId: string) => Promise<void>;
  onRestorePreviousWorking: () => Promise<void>;
  cloudSavedState: 'saved' | 'syncing' | 'error';
  verifyResult: VerifyResult;
  isVerifying: boolean;
  onRunVerify: (options?: {
    overrideFiles?: Record<ProjectFileName, string>;
    createSnapshotOnPass?: boolean;
  }) => Promise<void>;
  mentorMessages: MentorMessage[];
  onSendMentorMessage: (text: string) => Promise<void>;
  isMentorLoading: boolean;
  mentorError: string | null;
}

const TRIGGER_LABELS: Record<CodeSnapshot['triggerType'], string> = {
  test_pass: 'Test Pass',
  daily_auto: 'Auto-Save',
  pre_restore: 'Pre-Restore',
};

export const WebWorkspaceView: React.FC<WebWorkspaceViewProps> = ({
  isDark,
  onToggleTheme,
  onNavigate,
  streakDays,
  tier,
  onChangeTier,
  dailyHintsUsed,
  dailyHintsLimit,
  modules,
  activeModule,
  onSwitchModule,
  files,
  onChangeFile,
  snapshots,
  onRestoreSnapshot,
  onRestorePreviousWorking,
  cloudSavedState,
  verifyResult,
  isVerifying,
  onRunVerify,
  mentorMessages,
  onSendMentorMessage,
  isMentorLoading,
  mentorError,
}) => {
  const fileNames = Object.keys(files);
  const [leftTab, setLeftTab] = useState<'brief' | 'mentor'>('brief');
  const [rightTab, setRightTab] = useState<'tests' | 'terminal' | 'preview'>('tests');
  const [activeFile, setActiveFile] = useState<ProjectFileName>(activeModule.defaultFile || 'main.py');

  // Editor tweaks & snapshots
  const [tweaksOpen, setTweaksOpen] = useState(false);
  const [snapshotsOpen, setSnapshotsOpen] = useState(false);
  const [showLineNumbers, setShowLineNumbers] = useState(true);
  const [showInlineHints, setShowInlineHints] = useState(true);
  const [codeFont, setCodeFont] = useState<CodeFontChoice>('Fira Code');
  const [ligaturesEnabled, setLigaturesEnabled] = useState(true);
  const [activeVersion, setActiveVersion] = useState<string>(snapshots[0]?.version ?? 'v14');
  const [restoringId, setRestoringId] = useState<string | null>(null);

  // Cursor tracking for editor footer
  const [cursorPos, setCursorPos] = useState({ ln: 11, col: 34 });

  // Mentor input
  const [mentorInput, setMentorInput] = useState('');
  const mentorEndRef = useRef<HTMLDivElement | null>(null);

  // Interactive API Preview tester (Modules 3 & 4)
  const [apiTitleInput, setApiTitleInput] = useState('Ship FastAPI endpoints');
  const [apiTasks, setApiTasks] = useState<Array<{ id: number; title: string; done: boolean }>>([
    { id: 1, title: 'Write tests', done: false },
  ]);
  const [apiLastResponse, setApiLastResponse] = useState<{
    status: number;
    label: string;
    body: string;
  } | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!files[activeFile]) {
      setActiveFile(files[activeModule.defaultFile] ? activeModule.defaultFile : fileNames[0] ?? 'main.py');
    }
  }, [activeFile, activeModule.defaultFile, fileNames, files]);

  useEffect(() => {
    if (snapshots[0]?.version) {
      setActiveVersion(snapshots[0].version);
    }
  }, [snapshots]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTweaksOpen(false);
        setSnapshotsOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        void onRunVerify({ createSnapshotOnPass: true });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onRunVerify]);

  useEffect(() => {
    if (leftTab === 'mentor' && mentorEndRef.current) {
      mentorEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [mentorMessages, leftTab]);

  const updateCursorFromElement = (el: HTMLTextAreaElement) => {
    const pos = el.selectionStart || 0;
    const textUntilCursor = el.value.slice(0, pos);
    const lines = textUntilCursor.split('\n');
    setCursorPos({
      ln: lines.length,
      col: (lines[lines.length - 1]?.length ?? 0) + 1,
    });
  };

  const handleApplyReturnHint = () => {
    const currentMain = files['main.py'] ?? '';
    let updated = currentMain;
    if (currentMain.includes('def create_task(payload: TaskCreate):')) {
      updated = currentMain.replace(
        'def create_task(payload: TaskCreate):',
        'def create_task(payload: TaskCreate) -> TaskOut:'
      );
    } else if (currentMain.includes('def get_task(task_id: int):')) {
      updated = currentMain.replace(
        'def get_task(task_id: int):',
        'def get_task(task_id: int) -> TaskOut:'
      );
    }
    const nextFiles = { ...files, 'main.py': updated };
    onChangeFile('main.py', updated);
    setActiveFile('main.py');
    void onRunVerify({ overrideFiles: nextFiles, createSnapshotOnPass: true });
  };

  const handleRestoreSnap = async (snap: CodeSnapshot) => {
    setRestoringId(snap.id);
    try {
      await onRestoreSnapshot(snap.id);
      setActiveVersion(snap.version);
      setSnapshotsOpen(false);
    } finally {
      setRestoringId(null);
    }
  };

  const handleSendMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = mentorInput.trim();
    if (!trimmed || isMentorLoading) return;
    setMentorInput('');
    await onSendMentorMessage(trimmed);
  };

  const handleTestApiPost = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = apiTitleInput.trim();
    if (!trimmed) {
      setApiLastResponse({
        status: 422,
        label: '422 Unprocessable Entity',
        body: JSON.stringify(
          {
            detail: [
              {
                type: 'string_too_short',
                loc: ['body', 'title'],
                msg: 'String should have at least 1 character',
              },
            ],
          },
          null,
          2
        ),
      });
      return;
    }

    const created = {
      id: apiTasks.length + 1,
      title: trimmed,
      done: false,
    };
    setApiTasks((prev) => [...prev, created]);
    setApiLastResponse({
      status: 201,
      label: '201 Created',
      body: JSON.stringify(created, null, 2),
    });
  };

  const completedMilestones = verifyResult.milestones.filter((m) => m.done).length;
  const activeContent = files[activeFile] ?? '';
  const codeLines = activeContent.split('\n');
  const warningLineNum =
    activeFile === 'main.py' && verifyResult.ruffWarnings.length > 0
      ? verifyResult.ruffWarnings[0].line
      : -1;

  const fontFamilyClass = codeFont === 'JetBrains Mono' ? 'font-jetbrains' : 'font-code';
  const hintsRemaining = Math.max(0, dailyHintsLimit - dailyHintsUsed);
  const quotaExhausted = tier === 'free' && hintsRemaining === 0;
  const lintTargetFiles = fileNames.filter((name) => name !== 'test_main.py').join(' ') || 'main.py';

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background">
      {/* Top Workspace Header */}
      <header className="sticky top-0 z-30 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant px-gutter-lg xl:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md">
        {/* Left: Brand & Project Breadcrumb */}
        <div className="flex items-center gap-gutter-md min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('companion')}
            aria-label="Go to Mobile Companion Dashboard"
            className="w-9 h-9 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <MaterialIcon name="terminal" className="text-[20px]" />
          </button>
          <div className="flex items-center gap-gutter-sm min-w-0">
            <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0">
              PyPulse
            </span>
            <span className="text-light-outline dark:text-dark-outline hidden sm:inline" aria-hidden="true">
              /
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hidden xl:inline whitespace-nowrap shrink-0">
              {activeModule.moduleLabel}
            </span>
            <span className="text-light-outline dark:text-dark-outline hidden xl:inline" aria-hidden="true">
              /
            </span>
            <h1 className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate hidden sm:block">
              {activeModule.projectTitle}
            </h1>
          </div>
        </div>

        {/* Center: Clean single-line view navigation */}
        <nav aria-label="App views" className="hidden md:flex items-center gap-gutter-lg">
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className="text-label-lg font-label text-light-primary dark:text-dark-primary border-b-2 border-light-primary dark:border-dark-primary py-1 whitespace-nowrap shrink-0"
          >
            Workspace
          </button>
          <button
            type="button"
            onClick={() => onNavigate('companion')}
            className="text-label-lg font-label text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface py-1 transition-colors whitespace-nowrap shrink-0"
          >
            Companion
          </button>
          <button
            type="button"
            onClick={() => onNavigate('parsons')}
            className="text-label-lg font-label text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface py-1 transition-colors whitespace-nowrap shrink-0"
          >
            Practice
          </button>
          <button
            type="button"
            onClick={() => onNavigate('squad')}
            className="text-label-lg font-label text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface py-1 transition-colors whitespace-nowrap shrink-0"
          >
            Squad
          </button>
          <button
            type="button"
            onClick={() => onNavigate('onboarding')}
            className="text-label-lg font-label text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface py-1 transition-colors whitespace-nowrap shrink-0"
          >
            Onboarding
          </button>
        </nav>

        {/* Right: Cloud Sync, Run & Submit CTAs, Streak, Theme Toggle */}
        <div className="flex items-center gap-gutter-sm sm:gap-gutter-md shrink-0">
          <div
            className="hidden xl:inline-flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap shrink-0"
            role="status"
            aria-live="polite"
          >
            <MaterialIcon
              name={
                cloudSavedState === 'syncing'
                  ? 'sync'
                  : cloudSavedState === 'error'
                  ? 'cloud_off'
                  : 'cloud_done'
              }
              className={`text-[16px] ${
                cloudSavedState === 'syncing'
                  ? 'text-light-primary dark:text-dark-primary animate-spin'
                  : cloudSavedState === 'error'
                  ? 'text-light-error dark:text-dark-error'
                  : 'text-light-success dark:text-dark-success'
              }`}
            />
            <span className="font-body text-body-sm">
              {cloudSavedState === 'syncing'
                ? 'Syncing...'
                : cloudSavedState === 'error'
                ? 'Sync retry'
                : 'Saved to cloud'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void onRunVerify({ createSnapshotOnPass: false })}
            disabled={isVerifying}
            aria-label="Run code in sandbox"
            className="hidden sm:inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-lg transition-colors duration-state-change hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <MaterialIcon name="play_arrow" className="text-[18px]" />
            <span>Run</span>
          </button>

          <button
            type="button"
            onClick={() => void onRunVerify({ createSnapshotOnPass: true })}
            disabled={isVerifying}
            aria-label="Submit code to pytest and ruff (Control or Command plus Enter)"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-colors duration-state-change hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            <MaterialIcon name="task_alt" className="text-[18px]" />
            <span>{isVerifying ? 'Running...' : 'Submit'}</span>
          </button>

          <span
            role="status"
            aria-label={`${streakDays} day streak`}
            className="hidden sm:inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm tabular-nums whitespace-nowrap shrink-0"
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

      {/* Mobile View Switcher Bar for small screens */}
      <div className="md:hidden px-gutter-lg py-gutter-xs bg-light-surface-variant dark:bg-dark-surface-variant border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-gutter-sm overflow-x-auto">
        {(['workspace', 'companion', 'parsons', 'squad', 'onboarding'] as AppScreen[]).map((screen) => (
          <button
            key={screen}
            type="button"
            onClick={() => onNavigate(screen)}
            className={`px-gutter-md py-gutter-xs rounded-md font-label text-label-sm capitalize whitespace-nowrap shrink-0 ${
              screen === 'workspace'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            {screen === 'parsons' ? 'Practice' : screen}
          </button>
        ))}
      </div>

      {/* 3-Pane Split Layout (30% / 40% / 30%) */}
      <main className="flex-1 p-gutter-lg grid grid-cols-1 lg:grid-cols-10 gap-gutter-lg items-stretch">
        {/* LEFT PANE (30%): Project Brief, Curriculum Selector, Milestone Checklist & Socratic AI Mentor */}
        <section
          aria-label="Project brief and AI mentor"
          className="lg:col-span-3 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col overflow-hidden"
        >
          <div
            role="tablist"
            aria-label="Guidance views"
            className="px-gutter-md pt-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm"
          >
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                role="tab"
                aria-selected={leftTab === 'brief'}
                onClick={() => setLeftTab('brief')}
                className={`px-gutter-md py-gutter-sm border-b-2 font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                  leftTab === 'brief'
                    ? 'border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary'
                    : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                Brief &amp; Steps
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={leftTab === 'mentor'}
                onClick={() => setLeftTab('mentor')}
                className={`px-gutter-md py-gutter-sm border-b-2 font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                  leftTab === 'mentor'
                    ? 'border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary'
                    : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                AI Mentor
              </button>
            </div>
          </div>

          {leftTab === 'brief' ? (
            <div role="tabpanel" className="p-gutter-lg flex-1 flex flex-col gap-gutter-lg">
              {/* Curriculum Module Switcher (Modules 1-4) */}
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Curriculum Track (Modules 1–4)
                </span>
                <select
                  aria-label="Select curriculum module"
                  value={activeModule.slug}
                  onChange={(e) => void onSwitchModule(e.target.value)}
                  className="w-full rounded-md bg-light-surface-variant dark:bg-dark-surface-variant border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
                >
                  {modules.map((mod) => (
                    <option key={mod.slug} value={mod.slug}>
                      {mod.moduleLabel} — {mod.projectTitle}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    {activeModule.projectTitle}
                  </h2>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap shrink-0">
                    {completedMilestones}/{verifyResult.milestones.length} done
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  {activeModule.description}{' '}
                  <code className="font-code text-code-sm text-light-primary dark:text-dark-primary">
                    {activeModule.endpointSummary}
                  </code>
                </p>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Milestones
                </h3>
                <ul className="flex flex-col gap-gutter-sm">
                  {verifyResult.milestones.map((m) => (
                    <li
                      key={m.id}
                      className={`rounded-md p-gutter-md flex items-start gap-gutter-sm border ${
                        m.done
                          ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant'
                          : 'bg-light-primary-container dark:bg-dark-primary-container border-light-primary dark:border-dark-primary'
                      }`}
                    >
                      <MaterialIcon
                        name={m.done ? 'check_circle' : 'radio_button_checked'}
                        filled={m.done}
                        className={`text-[18px] shrink-0 mt-0.5 ${
                          m.done
                            ? 'text-light-success dark:text-dark-success'
                            : 'text-light-on-primary-container dark:text-dark-on-primary-container'
                        }`}
                      />
                      <span
                        className={`font-body text-body-sm ${
                          m.done
                            ? 'text-light-on-surface dark:text-dark-on-surface'
                            : 'text-light-on-primary-container dark:text-dark-on-primary-container'
                        }`}
                      >
                        {m.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div role="tabpanel" className="p-gutter-lg flex-1 flex flex-col justify-between gap-gutter-md min-h-[420px]">
              {/* Daily Socratic Quota Strip (FR-3) */}
              <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {tier === 'pro'
                    ? 'Pro · Unlimited daily hints'
                    : `${hintsRemaining} / ${dailyHintsLimit} daily hints remaining`}
                </span>
                {tier === 'free' ? (
                  <button
                    type="button"
                    onClick={() => void onChangeTier('pro')}
                    className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0"
                  >
                    Switch to Pro
                  </button>
                ) : (
                  <span className="font-label text-label-sm text-light-success dark:text-dark-success">
                    Active
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-gutter-md overflow-y-auto max-h-[420px] pr-1 flex-1">
                {mentorMessages.map((msg) =>
                  msg.role === 'model' ? (
                    <div
                      key={msg.id}
                      className="rounded-md bg-light-surface-variant dark:bg-dark-surface-variant p-gutter-md flex flex-col gap-gutter-xs"
                    >
                      <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                        Socratic Mentor
                      </span>
                      <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface text-pretty whitespace-pre-wrap">
                        {msg.text}
                      </p>
                    </div>
                  ) : (
                    <div
                      key={msg.id}
                      className="rounded-md bg-light-primary-container dark:bg-dark-primary-container p-gutter-md self-end max-w-[85%]"
                    >
                      <p className="font-body text-body-sm text-light-on-primary-container dark:text-dark-on-primary-container text-pretty whitespace-pre-wrap">
                        {msg.text}
                      </p>
                    </div>
                  )
                )}

                {isMentorLoading && (
                  <div className="rounded-md bg-light-surface-variant dark:bg-dark-surface-variant p-gutter-md flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                      Socratic Mentor
                    </span>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Thinking through your code...
                    </p>
                  </div>
                )}

                {mentorError && (
                  <div
                    role="alert"
                    className="rounded-md bg-light-error-container dark:bg-dark-error-container p-gutter-md text-light-on-error-container dark:text-dark-on-error-container font-body text-body-sm"
                  >
                    {mentorError}
                  </div>
                )}
                <div ref={mentorEndRef} />
              </div>

              <form onSubmit={handleSendMentor} className="flex items-center gap-gutter-sm">
                <input
                  type="text"
                  value={mentorInput}
                  onChange={(e) => setMentorInput(e.target.value)}
                  disabled={quotaExhausted}
                  aria-label="Ask Socratic AI Mentor"
                  placeholder={
                    quotaExhausted
                      ? 'Free daily limit reached — switch to Pro above'
                      : 'Ask for a hint...'
                  }
                  className="flex-1 rounded-md bg-light-surface-variant dark:bg-dark-surface-variant border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isMentorLoading || quotaExhausted || !mentorInput.trim()}
                  aria-label="Send message to AI Mentor"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary transition-colors duration-state-change hover:opacity-90 disabled:opacity-50 shrink-0"
                >
                  <MaterialIcon name="send" className="text-[18px]" />
                </button>
              </form>
            </div>
          )}
        </section>

        {/* CENTER PANE (40%): Multi-file Code Editor & IDE Tweaks */}
        <section
          aria-label="Code editor"
          className="lg:col-span-4 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col overflow-hidden relative"
        >
          {/* File Tabs & Editor Toolbar */}
          <div className="px-gutter-md pt-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
            <div role="tablist" aria-label="Project files" className="flex items-center gap-gutter-xs overflow-x-auto">
              {fileNames.map((fileName) => {
                const selected = activeFile === fileName;
                return (
                  <button
                    key={fileName}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveFile(fileName)}
                    className={`px-gutter-md py-gutter-sm border-b-2 font-code text-code-sm whitespace-nowrap shrink-0 transition-colors ${
                      selected
                        ? 'border-light-primary dark:border-dark-primary text-light-on-surface dark:text-dark-on-surface'
                        : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    {fileName}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-gutter-xs pb-gutter-xs shrink-0">
              <button
                type="button"
                onClick={() => {
                  setSnapshotsOpen((o) => !o);
                  setTweaksOpen(false);
                }}
                aria-expanded={snapshotsOpen}
                aria-label="Open Version History and Cloud Snapshots"
                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-sm tabular-nums transition-colors duration-state-change"
              >
                <MaterialIcon name="history" className="text-[15px]" />
                <span>{activeVersion}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTweaksOpen((o) => !o);
                  setSnapshotsOpen(false);
                }}
                aria-expanded={tweaksOpen}
                aria-label="Essential IDE Tweaks"
                className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
              >
                <MaterialIcon name="settings" className="text-[17px]" />
              </button>
            </div>
          </div>

          {/* Version History / Cloud Snapshot Timeline Popover */}
          {snapshotsOpen && (
            <div
              role="dialog"
              aria-label="Version History and Cloud Snapshots"
              className="absolute top-12 right-12 z-20 w-80 max-h-[420px] overflow-y-auto rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-lg"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                  Version History
                </h3>
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Esc to close
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Restoring backs up your current code automatically first.
              </p>
              <div className="flex flex-col gap-gutter-sm">
                {snapshots.map((snap) => (
                  <div
                    key={snap.id}
                    className={`w-full rounded-md p-gutter-md border transition-colors flex flex-col gap-gutter-xs ${
                      activeVersion === snap.version
                        ? 'bg-light-primary-container dark:bg-dark-primary-container border-light-primary dark:border-dark-primary text-light-on-primary-container dark:text-dark-on-primary-container'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-xs">
                        <span className="font-code text-code-sm font-medium">{snap.version}</span>
                        <span className="px-gutter-xs py-0.5 rounded-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm">
                          {TRIGGER_LABELS[snap.triggerType]}
                        </span>
                      </div>
                      <span className="font-body text-body-sm opacity-80 tabular-nums">
                        {snap.timestamp}
                      </span>
                    </div>
                    <p className="font-body text-body-sm">{snap.label}</p>
                    <div className="flex items-center justify-between pt-gutter-xs">
                      <span className="font-label text-label-sm opacity-80 tabular-nums">
                        {snap.testsPassed} tests passed
                      </span>
                      <button
                        type="button"
                        disabled={restoringId === snap.id}
                        onClick={() => void handleRestoreSnap(snap)}
                        className="px-gutter-sm py-0.5 rounded-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:opacity-90 disabled:opacity-50"
                      >
                        {restoringId === snap.id ? 'Restoring...' : 'Restore'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Essential IDE Tweaks Popover Panel */}
          {tweaksOpen && (
            <div
              role="dialog"
              aria-label="Essential IDE Tweaks"
              className="absolute top-12 right-gutter-md z-20 w-72 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-lg"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                  IDE Tweaks
                </h3>
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Esc to close
                </span>
              </div>

              <label className="flex items-center justify-between gap-gutter-sm cursor-pointer">
                <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                  Line Numbers
                </span>
                <input
                  type="checkbox"
                  checked={showLineNumbers}
                  onChange={(e) => setShowLineNumbers(e.target.checked)}
                  className="rounded-sm text-light-primary dark:text-dark-primary focus:ring-light-primary"
                />
              </label>

              <label className="flex items-center justify-between gap-gutter-sm cursor-pointer">
                <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                  Inline Auto-Complete Hints
                </span>
                <input
                  type="checkbox"
                  checked={showInlineHints}
                  onChange={(e) => setShowInlineHints(e.target.checked)}
                  className="rounded-sm text-light-primary dark:text-dark-primary focus:ring-light-primary"
                />
              </label>

              <label className="flex items-center justify-between gap-gutter-sm cursor-pointer">
                <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                  Font Ligatures (-&gt;, !=)
                </span>
                <input
                  type="checkbox"
                  checked={ligaturesEnabled}
                  onChange={(e) => setLigaturesEnabled(e.target.checked)}
                  className="rounded-sm text-light-primary dark:text-dark-primary focus:ring-light-primary"
                />
              </label>

              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Code Font
                </span>
                <div className="grid grid-cols-2 gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => setCodeFont('Fira Code')}
                    className={`px-gutter-sm py-gutter-xs rounded-sm border font-code text-code-sm ${
                      codeFont === 'Fira Code'
                        ? 'border-light-primary dark:border-dark-primary bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                        : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    Fira Code
                  </button>
                  <button
                    type="button"
                    onClick={() => setCodeFont('JetBrains Mono')}
                    className={`px-gutter-sm py-gutter-xs rounded-sm border font-jetbrains text-code-sm ${
                      codeFont === 'JetBrains Mono'
                        ? 'border-light-primary dark:border-dark-primary bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                        : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    JetBrains
                  </button>
                </div>
              </div>

              <div className="pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
                <button
                  type="button"
                  onClick={() => {
                    setTweaksOpen(false);
                    void onRestorePreviousWorking();
                  }}
                  className="w-full px-gutter-md py-gutter-xs rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
                >
                  Restore Previous Working Version
                </button>
              </div>
            </div>
          )}

          {/* Code Editor Surface with aligned editable textarea overlay */}
          <div className="flex-1 bg-light-surface-variant dark:bg-dark-surface-variant p-gutter-lg overflow-auto relative min-h-[380px]">
            <div
              className={`relative ${fontFamilyClass} ${
                ligaturesEnabled ? 'font-code-ligatures' : ''
              } text-code-md leading-[24px]`}
            >
              {/* Syntax-highlighted visual layer */}
              <div aria-hidden="true" className="flex flex-col pointer-events-none select-none">
                {codeLines.map((line, index) => {
                  const lineNumber = index + 1;
                  const isWarn = lineNumber === warningLineNum;
                  return (
                    <div
                      key={`${activeFile}-${lineNumber}`}
                      className={`flex items-start gap-gutter-lg min-h-[24px] leading-[24px] ${
                        isWarn
                          ? 'bg-light-warning-container dark:bg-dark-warning-container rounded-sm px-gutter-xs -mx-gutter-xs'
                          : ''
                      }`}
                    >
                      {showLineNumbers && (
                        <span
                          className={`w-6 text-right shrink-0 tabular-nums ${
                            isWarn
                              ? 'text-light-on-warning-container dark:text-dark-on-warning-container'
                              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          }`}
                        >
                          {lineNumber}
                        </span>
                      )}
                      <code
                        className={`whitespace-pre ${
                          isWarn
                            ? 'text-light-on-warning-container dark:text-dark-on-warning-container'
                            : 'text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        <SyntaxHighlightedLine code={line} isWarningLine={isWarn} />
                        {isWarn && showInlineHints && !line.includes('-> TaskOut') && (
                          <span className="text-light-on-warning-container dark:text-dark-on-warning-container opacity-75">
                            {' '}
                            # -&gt; TaskOut
                          </span>
                        )}
                      </code>
                    </div>
                  );
                })}
              </div>

              {/* Transparent editable textarea aligned over code column */}
              <textarea
                ref={textareaRef}
                value={activeContent}
                onChange={(e) => {
                  onChangeFile(activeFile, e.target.value);
                  updateCursorFromElement(e.target);
                }}
                onClick={(e) => updateCursorFromElement(e.currentTarget)}
                onKeyUp={(e) => updateCursorFromElement(e.currentTarget)}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                aria-label={`Python code editor for ${activeFile}`}
                style={{
                  paddingLeft: showLineNumbers ? '40px' : '0px',
                }}
                className={`absolute inset-0 w-full h-full bg-transparent text-transparent caret-light-primary dark:caret-dark-primary resize-none border-0 p-0 m-0 ${fontFamilyClass} text-code-md leading-[24px] whitespace-pre overflow-hidden focus:outline-none`}
              />
            </div>
          </div>

          {/* Editor Footer Status */}
          <div className="px-gutter-lg py-gutter-sm bg-light-surface dark:bg-dark-surface border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
            <span className="font-code text-code-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Python 3.12 · {activeModule.moduleNumber >= 3 ? 'FastAPI Sandbox' : 'Core Python'}
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Ln {cursorPos.ln}, Col {cursorPos.col} · Ctrl+Enter to Submit
            </span>
          </div>
        </section>

        {/* RIGHT PANE (30%): Tests & Lint, Terminal, API Preview */}
        <section
          aria-label="Test runner, terminal, and API preview"
          className="lg:col-span-3 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col overflow-hidden"
        >
          {/* Pane Tabs */}
          <div
            role="tablist"
            aria-label="Output views"
            className="px-gutter-md pt-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-gutter-sm"
          >
            <button
              type="button"
              role="tab"
              aria-selected={rightTab === 'tests'}
              onClick={() => setRightTab('tests')}
              className={`px-gutter-md py-gutter-sm border-b-2 font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                rightTab === 'tests'
                  ? 'border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary'
                  : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              Tests &amp; Lint
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={rightTab === 'terminal'}
              onClick={() => setRightTab('terminal')}
              className={`px-gutter-md py-gutter-sm border-b-2 font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                rightTab === 'terminal'
                  ? 'border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary'
                  : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              Terminal
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={rightTab === 'preview'}
              onClick={() => setRightTab('preview')}
              className={`px-gutter-md py-gutter-sm border-b-2 font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                rightTab === 'preview'
                  ? 'border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary'
                  : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              API
            </button>
          </div>

          {rightTab === 'tests' && (
            <div role="tabpanel" className="p-gutter-lg flex-1 flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span
                  role="status"
                  className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-sm tabular-nums ${
                    verifyResult.passedCount === verifyResult.totalCount
                      ? 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container'
                      : 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
                  }`}
                >
                  <MaterialIcon
                    name={
                      verifyResult.passedCount === verifyResult.totalCount ? 'check_circle' : 'error'
                    }
                    filled
                    className="text-[15px]"
                  />
                  <span>
                    pytest {verifyResult.passedCount}/{verifyResult.totalCount} passed
                  </span>
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {verifyResult.durationSeconds}
                </span>
              </div>

              <ul className="flex flex-col gap-gutter-sm">
                {verifyResult.tests.map((t) => (
                  <li
                    key={t.name}
                    className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-sm"
                  >
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      <MaterialIcon
                        name={t.passed ? 'check_circle' : 'cancel'}
                        filled
                        className={`text-[16px] shrink-0 ${
                          t.passed
                            ? 'text-light-success dark:text-dark-success'
                            : 'text-light-error dark:text-dark-error'
                        }`}
                      />
                      <code className="font-code text-code-sm text-light-on-surface dark:text-dark-on-surface truncate">
                        {t.name}
                      </code>
                    </div>
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                      {t.passed ? 'PASS' : 'FAIL'}
                    </span>
                  </li>
                ))}
              </ul>

              {verifyResult.ruffWarnings.length > 0 ? (
                <div
                  className="rounded-md bg-light-warning-container dark:bg-dark-warning-container p-gutter-md flex flex-col gap-gutter-sm"
                  role="status"
                >
                  <div className="flex items-center gap-gutter-xs text-light-on-warning-container dark:text-dark-on-warning-container">
                    <MaterialIcon name="lightbulb" className="text-[16px]" />
                    <span className="font-label text-label-sm">
                      ruff readability tip · Line {verifyResult.ruffWarnings[0].line}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-warning-container dark:text-dark-on-warning-container text-pretty">
                    {verifyResult.ruffWarnings[0].tip}
                  </p>
                  {verifyResult.ruffWarnings[0].code === 'ANN201' && (
                    <button
                      type="button"
                      onClick={handleApplyReturnHint}
                      className="self-start px-gutter-md py-gutter-xs rounded-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:opacity-90 transition-opacity"
                    >
                      Apply -&gt; TaskOut
                    </button>
                  )}
                </div>
              ) : (
                <div
                  className="rounded-md bg-light-success-container dark:bg-dark-success-container p-gutter-md flex items-center gap-gutter-sm text-light-on-success-container dark:text-dark-on-success-container"
                  role="status"
                >
                  <MaterialIcon name="verified" filled className="text-[18px] shrink-0" />
                  <p className="font-body text-body-sm">
                    ruff check passed with 0 warnings. All milestones complete!
                  </p>
                </div>
              )}
            </div>
          )}

          {rightTab === 'terminal' && (
            <div
              role="tabpanel"
              className="flex-1 bg-light-surface-variant dark:bg-dark-surface-variant p-gutter-lg font-code text-code-sm text-light-on-surface dark:text-dark-on-surface flex flex-col gap-gutter-xs min-h-[340px]"
            >
              <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                $ pytest -q
              </div>
              <div
                className={
                  verifyResult.passedCount === verifyResult.totalCount
                    ? 'text-light-on-success-container dark:text-dark-success'
                    : 'text-light-error dark:text-dark-error'
                }
              >
                {verifyResult.passedCount}/{verifyResult.totalCount} passed in {verifyResult.durationSeconds}
              </div>
              <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant pt-gutter-sm">
                $ ruff check {lintTargetFiles}
              </div>
              {verifyResult.ruffWarnings.length > 0 ? (
                verifyResult.ruffWarnings.map((w) => (
                  <div
                    key={`${w.code}-${w.line}`}
                    className="text-light-on-warning-container dark:text-dark-on-warning-container bg-light-warning-container dark:bg-dark-warning-container px-gutter-sm py-gutter-xs rounded-sm"
                  >
                    Line {w.line}: {w.message}
                  </div>
                ))
              ) : (
                <div className="text-light-on-success-container dark:text-dark-success">
                  All checks passed!
                </div>
              )}
            </div>
          )}

          {rightTab === 'preview' && (
            <div role="tabpanel" className="p-gutter-lg flex-1 flex flex-col gap-gutter-md">
              {activeModule.moduleNumber < 3 ? (
                <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                  <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                    {activeModule.moduleLabel}
                  </span>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Live FastAPI endpoint testing unlocks in Module 3. You can test{' '}
                    <code className="font-code text-code-sm">{activeModule.endpointSummary}</code>{' '}
                    via the Tests &amp; Lint runner or jump ahead to Module 3.
                  </p>
                  <button
                    type="button"
                    onClick={() => void onSwitchModule('module-3-fastapi-routes')}
                    className="self-start px-gutter-md py-gutter-xs rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm"
                  >
                    Open Module 3: FastAPI Routes
                  </button>
                </div>
              ) : (
                <>
                  <div className="rounded-md bg-light-surface-variant dark:bg-dark-surface-variant p-gutter-md flex items-center justify-between gap-gutter-sm">
                    <code className="font-code text-code-sm text-light-on-surface dark:text-dark-on-surface truncate">
                      https://vm-4821.pypulse.dev/docs
                    </code>
                    <span className="font-label text-label-sm text-light-on-success-container dark:text-dark-success shrink-0">
                      Live
                    </span>
                  </div>

                  <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="px-gutter-sm py-gutter-xs rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-code text-code-sm">
                        {activeModule.moduleNumber === 4 ? 'GET' : 'POST'}
                      </span>
                      <code className="font-code text-code-sm text-light-on-surface dark:text-dark-on-surface">
                        {activeModule.moduleNumber === 4 ? '/tasks/{task_id}' : '/tasks'}
                      </code>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {activeModule.description}
                    </p>

                    <form onSubmit={handleTestApiPost} className="flex flex-col gap-gutter-sm pt-gutter-xs">
                      <label className="flex flex-col gap-gutter-xs">
                        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Request JSON title
                        </span>
                        <div className="flex gap-gutter-xs">
                          <input
                            type="text"
                            value={apiTitleInput}
                            onChange={(e) => setApiTitleInput(e.target.value)}
                            placeholder="Task title (empty tests 422)"
                            className="flex-1 min-w-0 rounded-sm bg-light-surface-variant dark:bg-dark-surface-variant border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-gutter-xs font-code text-code-sm text-light-on-surface dark:text-dark-on-surface"
                          />
                          <button
                            type="submit"
                            className="px-gutter-md py-gutter-xs rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm whitespace-nowrap shrink-0"
                          >
                            Try POST
                          </button>
                        </div>
                      </label>
                    </form>

                    {apiLastResponse && (
                      <div className="rounded-sm bg-light-surface-variant dark:bg-dark-surface-variant p-gutter-sm flex flex-col gap-gutter-xs">
                        <span
                          className={`font-label text-label-sm ${
                            apiLastResponse.status === 201
                              ? 'text-light-success dark:text-dark-success'
                              : 'text-light-error dark:text-dark-error'
                          }`}
                        >
                          {apiLastResponse.label}
                        </span>
                        <pre className="font-code text-code-sm text-light-on-surface dark:text-dark-on-surface overflow-x-auto">
                          {apiLastResponse.body}
                        </pre>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
