export type AppScreen =
  | 'workspace'
  | 'companion'
  | 'parsons'
  | 'traceback'
  | 'flashcards'
  | 'squad'
  | 'profile'
  | 'onboarding';

export type ThemePreference = 'system' | 'light' | 'dark';

export type SubscriptionTier = 'free' | 'pro';

export type ProjectFileName = string;

export type CodeFontChoice = 'Fira Code' | 'JetBrains Mono';

export interface EditorSettings {
  lineNumbers: boolean;
  inlineHints: boolean;
  codeFont: CodeFontChoice;
  ligatures: boolean;
}

export interface TestCaseResult {
  name: string;
  passed: boolean;
}

export interface RuffWarning {
  line: number;
  code: string;
  message: string;
  tip: string;
}

export interface MilestoneStep {
  id: string;
  label: string;
  codeTerm: string;
  done: boolean;
}

export interface VerifyResult {
  tests: TestCaseResult[];
  passedCount: number;
  totalCount: number;
  durationSeconds: string;
  ruffWarnings: RuffWarning[];
  milestones: MilestoneStep[];
  terminalOutput?: string;
}

export interface MentorMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export interface CodeSnapshot {
  id: string;
  version: string;
  label: string;
  triggerType: 'test_pass' | 'daily_auto' | 'pre_restore';
  timestamp: string;
  testsPassed: number;
  files: Record<string, string>;
}

export interface CurriculumModule {
  slug: string;
  moduleNumber: number;
  moduleLabel: string;
  projectTitle: string;
  endpointSummary: string;
  description: string;
  defaultFile: string;
  files: Record<string, string>;
  previousWorkingFiles: Record<string, string>;
}

export interface ParsonsLine {
  id: string;
  code: string;
  correctOrder: number;
  correctIndent: number;
  initialIndent: number;
}

export interface ParsonsDrill {
  id: string;
  number: number;
  title: string;
  prompt: string;
  hint: string;
  xpReward: number;
  lines: ParsonsLine[];
}

export interface TracebackFixOption {
  id: string;
  code: string;
  isCorrect: boolean;
}

export interface TracebackCase {
  id: string;
  number: number;
  errorBadge: string;
  title: string;
  description: string;
  correctLine: number;
  hint: string;
  xpReward: number;
  lines: string[];
  fixOptions: TracebackFixOption[];
}

export interface FlashcardItem {
  id: string;
  topic: string;
  title: string;
  prompt: string;
  answer: string;
  code: string;
}

export interface SquadMember {
  id: string;
  initials: string;
  name: string;
  online: boolean;
}

export interface SquadPost {
  id: string;
  initials: string;
  author: string;
  timeAgo: string;
  online?: boolean;
  messageType?: 'chat' | 'hint' | 'milestone_event';
  badge?: string;
  body: string;
  thumbsUp: number;
  celebrate: number;
  userReactedUp?: boolean;
  userReactedCelebrate?: boolean;
  reported?: boolean;
}

export interface DiagnosticChallenge {
  id: number;
  label: string;
  title: string;
  description: string;
  codeBeforeBlank: string[];
  blankLinePrefix: string;
  blankLineSuffix: string;
  options: string[];
  correctOption: string;
}
