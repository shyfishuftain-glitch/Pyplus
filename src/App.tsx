import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppScreen,
  CodeSnapshot,
  MentorMessage,
  ProjectFileName,
  SquadPost,
  SubscriptionTier,
  ThemePreference,
  VerifyResult,
} from './types';
import {
  CURRICULUM_MODULES,
  INITIAL_MENTOR_MESSAGES,
  INITIAL_PROJECT_FILES,
  INITIAL_SNAPSHOTS,
  INITIAL_SQUAD_POSTS,
} from './data/pypulseData';
import { WebWorkspaceView } from './components/WebWorkspaceView';
import { CompanionHomeView } from './components/CompanionHomeView';
import { ParsonsPracticeView } from './components/ParsonsPracticeView';
import { TracebackDetectiveView } from './components/TracebackDetectiveView';
import { ConceptFlashcardsView } from './components/ConceptFlashcardsView';
import { StudySquadView } from './components/StudySquadView';
import { ProfileView } from './components/ProfileView';
import { OnboardingView } from './components/OnboardingView';

const INITIAL_VERIFY_RESULT: VerifyResult = {
  tests: [
    { name: 'test_create_task_201', passed: true },
    { name: 'test_empty_title_422', passed: true },
    { name: 'test_list_tasks', passed: true },
    { name: 'test_response_payload_fields', passed: true },
    { name: 'test_schema_min_length', passed: true },
    { name: 'test_app_title_metadata', passed: true },
  ],
  passedCount: 6,
  totalCount: 6,
  durationSeconds: '0.18s',
  ruffWarnings: [
    {
      line: 11,
      code: 'ANN201',
      message: 'ANN201 Missing return type annotation for `create_task`',
      tip: 'Add a return type annotation (`-> TaskOut`) so FastAPI auto-generates clean response schemas.',
    },
  ],
  milestones: [
    {
      id: 'm1',
      label: 'Define TaskCreate schema with min length 1',
      codeTerm: 'TaskCreate',
      done: true,
    },
    {
      id: 'm2',
      label: 'Return status_code=201 on valid POST',
      codeTerm: 'status_code=201',
      done: true,
    },
    {
      id: 'm3',
      label: 'Append created task to in-memory store',
      codeTerm: 'tasks_db.append',
      done: true,
    },
    {
      id: 'm4',
      label: 'Add -> TaskOut return type hint for ruff',
      codeTerm: '-> TaskOut',
      done: false,
    },
  ],
};

function getInitialScreen(): AppScreen {
  if (typeof window === 'undefined') return 'workspace';
  const hash = window.location.hash.replace('#', '') as AppScreen;
  const validScreens: AppScreen[] = [
    'workspace',
    'companion',
    'parsons',
    'traceback',
    'flashcards',
    'squad',
    'profile',
    'onboarding',
  ];
  if (validScreens.includes(hash)) return hash;
  return window.innerWidth < 768 ? 'companion' : 'workspace';
}

function getInitialThemePreference(): ThemePreference {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem('pypulse-theme-pref');
  if (saved === 'system' || saved === 'light' || saved === 'dark') {
    return saved;
  }
  const legacy = window.localStorage.getItem('pypulse-theme');
  if (legacy === 'dark' || legacy === 'light') return legacy;
  return 'system';
}

export default function App() {
  const [themePreference, setThemePreference] = useState<ThemePreference>(getInitialThemePreference);
  const [systemDark, setSystemDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const isDark =
    themePreference === 'system' ? systemDark : themePreference === 'dark';

  const [screen, setScreen] = useState<AppScreen>(getInitialScreen);
  const [tier, setTier] = useState<SubscriptionTier>('free');
  const [dailyHintsUsed, setDailyHintsUsed] = useState<number>(2);
  const [dailyHintsLimit, setDailyHintsLimit] = useState<number>(5);
  const [dailyXp, setDailyXp] = useState<number>(380);
  const dailyGoalXp = 500;
  const [streakDays, setStreakDays] = useState<number>(12);

  // Curriculum & Workspace IDE state
  const [activeModuleSlug, setActiveModuleSlug] = useState<string>('module-3-fastapi-routes');
  const [files, setFiles] = useState<Record<ProjectFileName, string>>(INITIAL_PROJECT_FILES);
  const [snapshots, setSnapshots] = useState<CodeSnapshot[]>(INITIAL_SNAPSHOTS);
  const [cloudSavedState, setCloudSavedState] = useState<'saved' | 'syncing' | 'error'>('saved');
  const [verifyResult, setVerifyResult] = useState<VerifyResult>(INITIAL_VERIFY_RESULT);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  // Socratic AI Mentor state
  const [mentorMessages, setMentorMessages] = useState<MentorMessage[]>(INITIAL_MENTOR_MESSAGES);
  const [isMentorLoading, setIsMentorLoading] = useState<boolean>(false);
  const [mentorError, setMentorError] = useState<string | null>(null);

  // Study Squad state
  const [squadPosts, setSquadPosts] = useState<SquadPost[]>(INITIAL_SQUAD_POSTS);

  const autoSaveTimerRef = useRef<number | null>(null);

  const activeModule =
    CURRICULUM_MODULES.find((m) => m.slug === activeModuleSlug) ?? CURRICULUM_MODULES[2];

  // Track OS dark-mode changes for System Auto preference (FR-6)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    setSystemDark(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  // Apply Tailwind dark class & persist theme preference
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('pypulse-theme-pref', themePreference);
  }, [isDark, themePreference]);

  // Hydrate cloud workspace & squad state on mount (FR-1 AC #2)
  const loadWorkspaceAndSquad = useCallback(async () => {
    try {
      const [wsRes, squadRes] = await Promise.all([
        fetch('/api/workspace'),
        fetch('/api/squad'),
      ]);
      if (wsRes.ok) {
        const ws = (await wsRes.json()) as {
          tier: SubscriptionTier;
          dailyHintsUsed: number;
          dailyHintsLimit: number;
          dailyXp: number;
          streakDays: number;
          activeModuleSlug: string;
          files: Record<string, string>;
          snapshots: CodeSnapshot[];
          verification: VerifyResult;
        };
        setTier(ws.tier);
        setDailyHintsUsed(ws.dailyHintsUsed);
        setDailyHintsLimit(ws.dailyHintsLimit);
        setDailyXp(ws.dailyXp);
        setStreakDays(ws.streakDays);
        setActiveModuleSlug(ws.activeModuleSlug);
        setFiles(ws.files);
        setSnapshots(ws.snapshots);
        setVerifyResult(ws.verification);
      }
      if (squadRes.ok) {
        const sq = (await squadRes.json()) as { posts: SquadPost[] };
        setSquadPosts(sq.posts);
      }
    } catch {
      // Keep initial defaults if offline
    }
  }, []);

  useEffect(() => {
    void loadWorkspaceAndSquad();
  }, [loadWorkspaceAndSquad]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as AppScreen;
      if (hash) setScreen(hash);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current !== null) {
        window.clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, []);

  const handleNavigate = useCallback((nextScreen: AppScreen) => {
    setScreen(nextScreen);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#${nextScreen}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleToggleTheme = useCallback(() => {
    setThemePreference(isDark ? 'light' : 'dark');
  }, [isDark]);

  const handleAwardXp = useCallback(async (amount: number) => {
    setDailyXp((prev) => prev + amount);
    try {
      const res = await fetch('/api/practice/record', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ xpDelta: amount }),
      });
      if (res.ok) {
        const data = (await res.json()) as { dailyXp: number; streakDays: number };
        setDailyXp(data.dailyXp);
        setStreakDays(data.streakDays);
      }
    } catch {
      // Optimistic local XP remains
    }
  }, []);

  // Real-time debounced cloud auto-save within 1.2s of typing pause (FR-1 AC #1)
  const scheduleCloudSave = useCallback(
    (moduleSlug: string, nextFiles: Record<ProjectFileName, string>) => {
      if (autoSaveTimerRef.current !== null) {
        window.clearTimeout(autoSaveTimerRef.current);
      }
      setCloudSavedState('syncing');
      autoSaveTimerRef.current = window.setTimeout(async () => {
        try {
          const res = await fetch('/api/workspace/save', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ moduleSlug, files: nextFiles }),
          });
          setCloudSavedState(res.ok ? 'saved' : 'error');
        } catch {
          setCloudSavedState('error');
        }
      }, 1200);
    },
    []
  );

  const handleChangeFile = useCallback(
    (file: ProjectFileName, content: string) => {
      setFiles((prev) => {
        const nextFiles = { ...prev, [file]: content };
        scheduleCloudSave(activeModuleSlug, nextFiles);
        return nextFiles;
      });
    },
    [activeModuleSlug, scheduleCloudSave]
  );

  const handleSwitchModule = useCallback(async (slug: string) => {
    if (autoSaveTimerRef.current !== null) {
      window.clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    const res = await fetch('/api/workspace/switch-module', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ moduleSlug: slug }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        activeModuleSlug: string;
        files: Record<string, string>;
        verification: VerifyResult;
      };
      setActiveModuleSlug(data.activeModuleSlug);
      setFiles(data.files);
      setVerifyResult(data.verification);
      setCloudSavedState('saved');
    }
  }, []);

  const handleRestoreSnapshot = useCallback(async (snapshotId: string) => {
    if (autoSaveTimerRef.current !== null) {
      window.clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    const res = await fetch('/api/workspace/restore', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ snapshotId }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        files: Record<string, string>;
        snapshots: CodeSnapshot[];
        verification: VerifyResult;
      };
      setFiles(data.files);
      setSnapshots(data.snapshots);
      setVerifyResult(data.verification);
      setCloudSavedState('saved');
    }
  }, []);

  const handleRunVerify = useCallback(
    async (options?: {
      overrideFiles?: Record<ProjectFileName, string>;
      createSnapshotOnPass?: boolean;
    }) => {
      const payloadFiles = options?.overrideFiles ?? files;
      const createSnapshotOnPass = options?.createSnapshotOnPass ?? true;
      setIsVerifying(true);
      try {
        const res = await fetch('/api/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            moduleSlug: activeModuleSlug,
            files: payloadFiles,
            createSnapshotOnPass,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as VerifyResult & {
            createdSnapshot?: CodeSnapshot | null;
            snapshots?: CodeSnapshot[];
          };
          setVerifyResult({
            tests: data.tests,
            passedCount: data.passedCount,
            totalCount: data.totalCount,
            durationSeconds: data.durationSeconds,
            ruffWarnings: data.ruffWarnings,
            milestones: data.milestones,
          });
          if (data.snapshots) {
            setSnapshots(data.snapshots);
          }
          setCloudSavedState('saved');

          if (data.createdSnapshot) {
            const sqRes = await fetch('/api/squad');
            if (sqRes.ok) {
              const sq = (await sqRes.json()) as { posts: SquadPost[] };
              setSquadPosts(sq.posts);
            }
          }
        }
      } finally {
        setIsVerifying(false);
      }
    },
    [activeModuleSlug, files]
  );

  const handleRestorePreviousWorking = useCallback(async () => {
    const restored = { ...activeModule.previousWorkingFiles };
    setFiles(restored);
    await handleRunVerify({ overrideFiles: restored, createSnapshotOnPass: true });
  }, [activeModule.previousWorkingFiles, handleRunVerify]);

  const handleSendMentorMessage = useCallback(
    async (text: string) => {
      const userMsg: MentorMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text,
      };
      const nextHistory = [...mentorMessages, userMsg];
      setMentorMessages(nextHistory);
      setIsMentorLoading(true);
      setMentorError(null);

      try {
        const res = await fetch('/api/mentor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            history: nextHistory.map((m) => ({ role: m.role, text: m.text })),
            files,
            ruffWarnings: verifyResult.ruffWarnings,
            testsPassed: verifyResult.passedCount,
            testsTotal: verifyResult.totalCount,
          }),
        });

        const data = (await res.json()) as {
          reply?: string;
          error?: string;
          dailyHintsUsed?: number;
          dailyHintsLimit?: number;
          tier?: SubscriptionTier;
        };
        if (typeof data.dailyHintsUsed === 'number') setDailyHintsUsed(data.dailyHintsUsed);
        if (typeof data.dailyHintsLimit === 'number') setDailyHintsLimit(data.dailyHintsLimit);
        if (data.tier) setTier(data.tier);

        if (!res.ok || !data.reply) {
          setMentorError(data.error || 'Unable to reach Socratic AI Mentor.');
          return;
        }

        const modelMsg: MentorMessage = {
          id: `m-${Date.now()}`,
          role: 'model',
          text: data.reply,
        };
        setMentorMessages((prev) => [...prev, modelMsg]);
      } catch {
        setMentorError('Network error while contacting Socratic AI Mentor.');
      } finally {
        setIsMentorLoading(false);
      }
    },
    [files, mentorMessages, verifyResult]
  );

  const handleChangeTier = useCallback(async (nextTier: SubscriptionTier) => {
    const res = await fetch('/api/account/tier', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tier: nextTier }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        tier: SubscriptionTier;
        dailyHintsUsed: number;
        dailyHintsLimit: number;
      };
      setTier(data.tier);
      setDailyHintsUsed(data.dailyHintsUsed);
      setDailyHintsLimit(data.dailyHintsLimit);
      setMentorError(null);
    }
  }, []);

  const handleToggleReaction = useCallback(async (postId: string, kind: 'up' | 'celebrate') => {
    setSquadPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        if (kind === 'up') {
          const nextPressed = !post.userReactedUp;
          return {
            ...post,
            userReactedUp: nextPressed,
            thumbsUp: post.thumbsUp + (nextPressed ? 1 : -1),
          };
        }
        const nextPressed = !post.userReactedCelebrate;
        return {
          ...post,
          userReactedCelebrate: nextPressed,
          celebrate: post.celebrate + (nextPressed ? 1 : -1),
        };
      })
    );
    try {
      await fetch(`/api/squad/messages/${encodeURIComponent(postId)}/react`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind }),
      });
    } catch {
      // Optimistic reaction retained
    }
  }, []);

  const handleAddSquadPost = useCallback(
    async (text: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/squad/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ body: text }),
        });
        const data = (await res.json()) as { post?: SquadPost; error?: string };
        if (!res.ok || !data.post) {
          return {
            ok: false,
            error:
              data.error ||
              'Message held by automated safety filter. Keep squad check-ins constructive.',
          };
        }
        setSquadPosts((prev) => [data.post!, ...prev]);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while posting check-in.' };
      }
    },
    []
  );

  const handleReportPost = useCallback(async (postId: string) => {
    setSquadPosts((prev) => prev.filter((p) => p.id !== postId));
    try {
      await fetch(`/api/squad/messages/${encodeURIComponent(postId)}/report`, {
        method: 'POST',
      });
    } catch {
      // Local removal stays consistent
    }
  }, []);

  const handleDeleteAccount = useCallback(async () => {
    const res = await fetch('/api/account', { method: 'DELETE' });
    if (res.ok) {
      setMentorMessages(INITIAL_MENTOR_MESSAGES);
      setMentorError(null);
      await loadWorkspaceAndSquad();
    }
  }, [loadWorkspaceAndSquad]);

  const moduleSubtitle = `${activeModule.moduleLabel.split(':')[0]} · ${activeModule.projectTitle}`;

  switch (screen) {
    case 'workspace':
      return (
        <WebWorkspaceView
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onNavigate={handleNavigate}
          streakDays={streakDays}
          tier={tier}
          onChangeTier={handleChangeTier}
          dailyHintsUsed={dailyHintsUsed}
          dailyHintsLimit={dailyHintsLimit}
          modules={CURRICULUM_MODULES}
          activeModule={activeModule}
          onSwitchModule={handleSwitchModule}
          files={files}
          onChangeFile={handleChangeFile}
          snapshots={snapshots}
          onRestoreSnapshot={handleRestoreSnapshot}
          onRestorePreviousWorking={handleRestorePreviousWorking}
          cloudSavedState={cloudSavedState}
          verifyResult={verifyResult}
          isVerifying={isVerifying}
          onRunVerify={handleRunVerify}
          mentorMessages={mentorMessages}
          onSendMentorMessage={handleSendMentorMessage}
          isMentorLoading={isMentorLoading}
          mentorError={mentorError}
        />
      );
    case 'companion':
      return (
        <CompanionHomeView
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onNavigate={handleNavigate}
          dailyXp={dailyXp}
          dailyGoalXp={dailyGoalXp}
          streakDays={streakDays}
          testsPassed={verifyResult.passedCount}
          testsTotal={verifyResult.totalCount}
          moduleSubtitle={moduleSubtitle}
          projectTitle={activeModule.projectTitle}
          latestSquadPost={squadPosts[0]}
          onToggleReaction={handleToggleReaction}
        />
      );
    case 'parsons':
      return (
        <ParsonsPracticeView
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onNavigate={handleNavigate}
          onAwardXp={handleAwardXp}
        />
      );
    case 'traceback':
      return (
        <TracebackDetectiveView
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onNavigate={handleNavigate}
          onAwardXp={handleAwardXp}
        />
      );
    case 'flashcards':
      return (
        <ConceptFlashcardsView
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onNavigate={handleNavigate}
          onAwardXp={handleAwardXp}
        />
      );
    case 'squad':
      return (
        <StudySquadView
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onNavigate={handleNavigate}
          streakDays={streakDays}
          moduleSubtitle={moduleSubtitle}
          posts={squadPosts}
          onAddPost={handleAddSquadPost}
          onToggleReaction={handleToggleReaction}
          onReportPost={handleReportPost}
        />
      );
    case 'profile':
      return (
        <ProfileView
          isDark={isDark}
          themePreference={themePreference}
          onChangeThemePreference={setThemePreference}
          onToggleTheme={handleToggleTheme}
          onNavigate={handleNavigate}
          dailyXp={dailyXp}
          dailyGoalXp={dailyGoalXp}
          streakDays={streakDays}
          tier={tier}
          onChangeTier={handleChangeTier}
          activeModule={activeModule}
          onDeleteAccount={handleDeleteAccount}
        />
      );
    case 'onboarding':
      return (
        <OnboardingView
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onNavigate={handleNavigate}
        />
      );
    default:
      return null;
  }
}
