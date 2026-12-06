export type GradeLevel =
  | 'الصف الخامس'
  | 'الصف السادس'
  | 'الصف السابع'
  | 'الصف الثامن'
  | 'الصف التاسع'
  | 'الصف العاشر';

export type SectionName = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';

export type PeriodNumber = '1' | '2' | '3' | '4' | '5' | '6' | '7';

export type SubjectId =
  | 'math'
  | 'science'
  | 'chemistry'
  | 'physics'
  | 'biology'
  | 'arabic'
  | 'english'
  | 'social'
  | 'islamic'
  | 'it'
  | 'career'
  | 'life';

export type QuestionDifficulty = 'medium_hard' | 'very_hard';

export type BadgeId =
  | 'first_login'
  | 'streak_2'
  | 'daily_solver'
  | 'level_intermediate'
  | 'level_pro'
  | 'perfect_score';

export type ProgressionTierId = 'beginner' | 'intermediate' | 'pro';

export interface StudentProfile {
  name: string;
  grade: GradeLevel;
  section: SectionName;
}

export interface TeacherProfile {
  name: string;
  period: PeriodNumber;
  grade: GradeLevel;
  section: SectionName;
  subjectId: SubjectId;
}

export interface ClassroomTeamState {
  id: string;
  name: string;
  score: number;
  questionsAnswered: number;
  accent: string;
}

export interface ClassroomSessionState {
  sessionKey: string;
  teacher: TeacherProfile;
  teams: ClassroomTeamState[];
  currentRound: number;
  maxRounds: number;
  selectedTeamId: string | null;
  completedTurnsInRound: string[];
  finished: boolean;
  updatedAt: number;
}

export interface SubjectInfo {
  id: SubjectId;
  name: string;
  subtitle?: Partial<Record<GradeLevel, string>>;
  grades?: GradeLevel[];
  shortDesc: Partial<Record<GradeLevel, string>>;
  topics: Partial<Record<GradeLevel, string[]>>;
  accentHex: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  difficulty: QuestionDifficulty;
  topic: string;
  explanation: string;
}

export interface WrongAnswerRecord {
  question: string;
  options: [string, string, string, string];
  selectedIndex: number | null;
  correctIndex: number;
  topic: string;
  explanation: string;
}

export interface QuestionReviewRecord {
  question: string;
  options: [string, string, string, string];
  selectedIndex: number;
  correctIndex: number;
  difficulty: QuestionDifficulty;
  topic: string;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  subjectId: SubjectId;
  subjectName: string;
  grade: GradeLevel;
  score: number;
  total: number;
  pointsEarned?: number;
  timestamp: number;
  source: 'gemini' | 'offline_bank';
  awardTier: 'gold' | 'silver' | 'bronze' | null;
  verificationCode: string | null;
  wrongAnswers: WrongAnswerRecord[];
  allReviews?: QuestionReviewRecord[];
}

export interface MilestoneCertificateRecord {
  id: string;
  cycleNumber: number;
  tierTitle: string;
  pointsAtIssue: number;
  code: string;
  issuedAt: number;
}

export interface StudentAccountState {
  accountKey: string;
  profile: StudentProfile;
  points: number;
  loginDates: string[];
  streakDays: number;
  daysAbsentSinceLastLogin: number;
  lastDailyBonusDate: string | null;
  dailyChallengeCompletedDates: string[];
  dailyCurriculumBonusDates: string[];
  dailyTreasureClaimedDates: string[];
  readSummaryIds: string[];
  unlockedBadges: Partial<Record<BadgeId, number>>;
  milestoneCertificates: MilestoneCertificateRecord[];
  attempts: QuizAttempt[];
  askedStems: Partial<Record<SubjectId, string[]>>;
  thankYouCertificateCode: string | null;
  thankYouCertificateIssuedAt: number | null;
}

export interface BadgeDefinition {
  id: BadgeId;
  title: string;
  description: string;
}

export interface DailyChallengeItem {
  id: string;
  category: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
