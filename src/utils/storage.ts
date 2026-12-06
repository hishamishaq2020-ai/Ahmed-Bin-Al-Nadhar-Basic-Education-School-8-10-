import type {
  BadgeDefinition,
  BadgeId,
  ClassroomSessionState,
  MilestoneCertificateRecord,
  ProgressionTierId,
  QuizAttempt,
  StudentAccountState,
  StudentProfile,
  SubjectId,
  SubjectInfo,
  TeacherProfile,
} from '../types';
import { getTodayDateKey } from '../data/dailyChallenges';
import { getSubjectsForGrade, getSubjectDisplayTitle } from '../data/subjects';

const ACCOUNTS_KEY = 'abn_lrc_accounts_v2';
const ACTIVE_ACCOUNT_KEY = 'abn_lrc_active_account_key_v2';

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first_login',
    title: 'وسام البداية المشرقة',
    description: 'تسجيل الدخول والانضمام إلى منصة التحدي الذكية بمدرسة أحمد بن النظر.',
  },
  {
    id: 'streak_2',
    title: 'وسام المثابرة اليومية',
    description: 'الدخول إلى المنصة يومين متتاليين على الأقل.',
  },
  {
    id: 'daily_solver',
    title: 'وسام واحة المكافآت',
    description: 'حل تحديات ومكافآت الـ 24 ساعة اليومية في ملجأ النقاط.',
  },
  {
    id: 'level_intermediate',
    title: 'وسام المستوى المتوسط',
    description: 'إتمام أول 1000 نقطة والارتقاء من مستوى مبتدئ إلى متوسط.',
  },
  {
    id: 'level_pro',
    title: 'وسام المحترف الذهبي',
    description: 'إتمام 2000 نقطة والوصول إلى مستوى محترف عن جدارة.',
  },
  {
    id: 'perfect_score',
    title: 'وسام العلامة الكاملة',
    description: 'تحقيق الدرجة النهائية 25 من 25 في أحد اختبارات المواد الدراسية.',
  },
];

export interface StudentLevelInfo {
  tierId: ProgressionTierId;
  title: string;
  nextTitle: string;
  cycleNumber: number;
  completedCycles: number;
  tierPoints: number;
  tierTarget: number;
  pointsToNext: number;
}

export function getStudentLevel(points: number): StudentLevelInfo {
  const safePoints = Math.max(0, points);
  const completedCycles = Math.floor(safePoints / 1000);
  const tierPoints = safePoints % 1000;
  const pointsToNext = 1000 - tierPoints;

  if (completedCycles === 0) {
    return {
      tierId: 'beginner',
      title: 'مبتدئ',
      nextTitle: 'متوسط',
      cycleNumber: 1,
      completedCycles: 0,
      tierPoints,
      tierTarget: 1000,
      pointsToNext,
    };
  }

  if (completedCycles === 1) {
    return {
      tierId: 'intermediate',
      title: 'متوسط',
      nextTitle: 'محترف',
      cycleNumber: 2,
      completedCycles: 1,
      tierPoints,
      tierTarget: 1000,
      pointsToNext,
    };
  }

  const proStage = completedCycles - 1;
  return {
    tierId: 'pro',
    title: proStage === 1 ? 'محترف' : `محترف · المرحلة ${proStage}`,
    nextTitle: `محترف · المرحلة ${proStage + 1}`,
    cycleNumber: completedCycles + 1,
    completedCycles,
    tierPoints,
    tierTarget: 1000,
    pointsToNext,
  };
}

export interface PointsRateTable {
  dailyLogin: number;
  dailyRiddle: number;
  dailyCurriculum: number;
  dailyTreasure: number;
  quizPerCorrect: number;
  quizCompletion: number;
  difficultyLabel: string;
}

export function getPointsRatesForPoints(points: number): PointsRateTable {
  const { tierId } = getStudentLevel(points);
  if (tierId === 'beginner') {
    return {
      dailyLogin: 50,
      dailyRiddle: 150,
      dailyCurriculum: 100,
      dailyTreasure: 50,
      quizPerCorrect: 40,
      quizCompletion: 80,
      difficultyLabel: 'سريع (المرحلة الأولى)',
    };
  }
  if (tierId === 'intermediate') {
    return {
      dailyLogin: 35,
      dailyRiddle: 90,
      dailyCurriculum: 60,
      dailyTreasure: 35,
      quizPerCorrect: 20,
      quizCompletion: 45,
      difficultyLabel: 'متوازن (تحدي المستوى المتوسط)',
    };
  }
  return {
    dailyLogin: 20,
    dailyRiddle: 50,
    dailyCurriculum: 35,
    dailyTreasure: 20,
    quizPerCorrect: 10,
    quizCompletion: 25,
    difficultyLabel: 'نخبوي صعب (تحدي المحترفين)',
  };
}

export function normalizeStudentName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function validateTripleName(rawName: string): {
  valid: boolean;
  normalized: string;
  wordCount: number;
  error?: string;
} {
  const normalized = normalizeStudentName(rawName);
  if (!normalized) {
    return {
      valid: false,
      normalized: '',
      wordCount: 0,
      error: 'يرجى إدخال الاسم الثلاثي للطالب (الاسم الأول + اسم الأب + القبيلة).',
    };
  }

  const words = normalized.split(' ').filter((w) => w.length > 0);
  if (words.length !== 3) {
    return {
      valid: false,
      normalized,
      wordCount: words.length,
      error:
        words.length < 3
          ? `الاسم المدخل مكون من ${words.length} ${words.length === 1 ? 'كلمة' : 'كلمتين'} فقط؛ يجب إدخال الاسم الثلاثي من 3 كلمات بالضبط (الأول + الأب + القبيلة).`
          : `الاسم المدخل مكون من ${words.length} كلمات؛ يجب إدخال الاسم الثلاثي فقط المكون من 3 كلمات بالضبط (الأول + الأب + القبيلة).`,
    };
  }

  const hasInvalidWord = words.some((w) => w.replace(/[^\p{L}]/gu, '').length < 2);
  if (hasInvalidWord) {
    return {
      valid: false,
      normalized,
      wordCount: words.length,
      error: 'يرجى كتابة كل كلمة في الاسم الثلاثي بحروف واضحة (حرفان على الأقل لكل كلمة).',
    };
  }

  return { valid: true, normalized, wordCount: 3 };
}

export function buildAccountKey(profile: StudentProfile): string {
  return `${normalizeStudentName(profile.name)}|${profile.grade}|${profile.section}`;
}

function migrateAccountShape(rawAccount: StudentAccountState): StudentAccountState {
  const rawBadges = { ...(rawAccount.unlockedBadges || {}) } as Record<string, number>;
  const cleanedBadges: Partial<Record<BadgeId, number>> = {};

  if (rawBadges.first_login) cleanedBadges.first_login = rawBadges.first_login;
  if (rawBadges.streak_2) cleanedBadges.streak_2 = rawBadges.streak_2;
  if (rawBadges.daily_solver) cleanedBadges.daily_solver = rawBadges.daily_solver;
  if (rawBadges.perfect_score) cleanedBadges.perfect_score = rawBadges.perfect_score;
  if (rawBadges.level_intermediate || rawBadges.thousand_points) {
    cleanedBadges.level_intermediate = rawBadges.level_intermediate ?? rawBadges.thousand_points;
  }
  if (rawBadges.level_pro) cleanedBadges.level_pro = rawBadges.level_pro;

  return {
    ...rawAccount,
    daysAbsentSinceLastLogin: rawAccount.daysAbsentSinceLastLogin ?? 0,
    dailyChallengeCompletedDates: rawAccount.dailyChallengeCompletedDates ?? [],
    dailyCurriculumBonusDates: rawAccount.dailyCurriculumBonusDates ?? [],
    dailyTreasureClaimedDates: rawAccount.dailyTreasureClaimedDates ?? [],
    readSummaryIds: rawAccount.readSummaryIds ?? [],
    unlockedBadges: cleanedBadges,
    milestoneCertificates: rawAccount.milestoneCertificates ?? [],
  };
}

function readAllAccounts(): Record<string, StudentAccountState> {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const result: Record<string, StudentAccountState> = {};
    for (const [k, v] of Object.entries(parsed)) {
      result[k] = migrateAccountShape(v as StudentAccountState);
    }
    return result;
  } catch {
    return {};
  }
}

function writeAllAccounts(accounts: Record<string, StudentAccountState>): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

export function saveAccountState(account: StudentAccountState): void {
  const accounts = readAllAccounts();
  accounts[account.accountKey] = account;
  writeAllAccounts(accounts);
}

function daysBetweenDateKeys(prevDate: string, currentDate: string): number {
  const [py, pm, pd] = prevDate.split('-').map(Number);
  const [cy, cm, cd] = currentDate.split('-').map(Number);
  const prevMs = Date.UTC(py, pm - 1, pd);
  const currMs = Date.UTC(cy, cm - 1, cd);
  return Math.round((currMs - prevMs) / 86400000);
}

function evaluateAndUnlockBadges(account: StudentAccountState): {
  updatedAccount: StudentAccountState;
  newlyUnlockedBadges: BadgeId[];
} {
  const now = Date.now();
  const badges: Partial<Record<BadgeId, number>> = { ...account.unlockedBadges };
  const newlyUnlockedBadges: BadgeId[] = [];

  const grant = (id: BadgeId) => {
    if (!badges[id]) {
      badges[id] = now;
      newlyUnlockedBadges.push(id);
    }
  };

  grant('first_login');
  if (account.streakDays >= 2) grant('streak_2');
  if (
    account.dailyChallengeCompletedDates.length >= 1 ||
    account.dailyCurriculumBonusDates.length >= 1 ||
    account.dailyTreasureClaimedDates.length >= 1
  ) {
    grant('daily_solver');
  }
  if (account.points >= 1000) grant('level_intermediate');
  if (account.points >= 2000) grant('level_pro');
  if (account.attempts.some((a) => a.score >= 25)) grant('perfect_score');

  const completedCycles = Math.floor(account.points / 1000);
  const existingCerts = [...(account.milestoneCertificates ?? [])];
  for (let cycle = 1; cycle <= completedCycles; cycle++) {
    if (!existingCerts.some((c) => c.cycleNumber === cycle)) {
      const milestoneTitle =
        cycle === 1
          ? 'اجتياز مستوى مبتدئ والارتقاء إلى متوسط'
          : cycle === 2
          ? 'اجتياز مستوى متوسط والارتقاء إلى محترف'
          : `التميز في مستوى محترف (المرحلة ${cycle - 1})`;
      existingCerts.push({
        id: `mcert_${cycle}_${now}`,
        cycleNumber: cycle,
        tierTitle: milestoneTitle,
        pointsAtIssue: cycle * 1000,
        code: generateVerificationCode('THK'),
        issuedAt: now,
      });
    }
  }

  let certCode = account.thankYouCertificateCode;
  let certIssuedAt = account.thankYouCertificateIssuedAt;
  if (existingCerts.length > 0) {
    const latestCert = existingCerts[existingCerts.length - 1];
    certCode = latestCert.code;
    certIssuedAt = latestCert.issuedAt;
  }

  return {
    updatedAccount: {
      ...account,
      unlockedBadges: badges,
      milestoneCertificates: existingCerts,
      thankYouCertificateCode: certCode,
      thankYouCertificateIssuedAt: certIssuedAt,
    },
    newlyUnlockedBadges,
  };
}

export function loadActiveAccount(): {
  account: StudentAccountState;
  dailyBonusAwarded: number;
  newlyUnlockedBadges: BadgeId[];
} | null {
  try {
    const activeKey = localStorage.getItem(ACTIVE_ACCOUNT_KEY);
    if (!activeKey) return null;
    const accounts = readAllAccounts();
    const existing = accounts[activeKey];
    if (!existing) return null;

    const today = getTodayDateKey();
    let updated = { ...existing };
    let dailyBonusAwarded = 0;

    if (updated.lastDailyBonusDate !== today) {
      const prevLast = updated.loginDates[updated.loginDates.length - 1];
      let nextStreak = updated.streakDays || 1;
      let absentDays = 0;

      if (prevLast && prevLast !== today) {
        const diff = daysBetweenDateKeys(prevLast, today);
        if (diff === 1) {
          nextStreak = nextStreak + 1;
        } else {
          nextStreak = 1;
          if (diff > 1) absentDays = diff - 1;
        }
      }

      const rates = getPointsRatesForPoints(updated.points);
      dailyBonusAwarded = rates.dailyLogin;

      const nextDates = updated.loginDates.includes(today)
        ? updated.loginDates
        : [...updated.loginDates, today].slice(-60);

      updated = {
        ...updated,
        points: updated.points + dailyBonusAwarded,
        lastDailyBonusDate: today,
        loginDates: nextDates,
        streakDays: nextStreak,
        daysAbsentSinceLastLogin: absentDays,
      };
    }

    const evaluated = evaluateAndUnlockBadges(updated);
    saveAccountState(evaluated.updatedAccount);
    return {
      account: evaluated.updatedAccount,
      dailyBonusAwarded,
      newlyUnlockedBadges: evaluated.newlyUnlockedBadges,
    };
  } catch {
    return null;
  }
}

export function loginOrRestoreAccount(profile: StudentProfile): {
  account: StudentAccountState;
  dailyBonusAwarded: number;
  isReturning: boolean;
  newlyUnlockedBadges: BadgeId[];
} {
  const normalizedProfile: StudentProfile = {
    name: normalizeStudentName(profile.name),
    grade: profile.grade,
    section: profile.section,
  };
  const accountKey = buildAccountKey(normalizedProfile);
  const accounts = readAllAccounts();
  const existing = accounts[accountKey];
  const today = getTodayDateKey();

  let account: StudentAccountState;
  let dailyBonusAwarded = 0;
  const isReturning = Boolean(existing);

  if (existing) {
    const prevLast = existing.loginDates[existing.loginDates.length - 1];
    let nextStreak = existing.streakDays || 1;
    let absentDays = existing.daysAbsentSinceLastLogin ?? 0;

    if (prevLast && prevLast !== today) {
      const diff = daysBetweenDateKeys(prevLast, today);
      if (diff === 1) {
        nextStreak = nextStreak + 1;
        absentDays = 0;
      } else {
        nextStreak = 1;
        absentDays = diff > 1 ? diff - 1 : 0;
      }
    }

    const nextDates = existing.loginDates.includes(today)
      ? existing.loginDates
      : [...existing.loginDates, today].slice(-60);

    const needsDailyBonus = existing.lastDailyBonusDate !== today;
    if (needsDailyBonus) {
      dailyBonusAwarded = getPointsRatesForPoints(existing.points).dailyLogin;
    }

    account = {
      ...existing,
      profile: normalizedProfile,
      points: existing.points + dailyBonusAwarded,
      lastDailyBonusDate: today,
      loginDates: nextDates,
      streakDays: nextStreak,
      daysAbsentSinceLastLogin: absentDays,
    };
  } else {
    dailyBonusAwarded = getPointsRatesForPoints(0).dailyLogin;
    account = {
      accountKey,
      profile: normalizedProfile,
      points: dailyBonusAwarded,
      loginDates: [today],
      streakDays: 1,
      daysAbsentSinceLastLogin: 0,
      lastDailyBonusDate: today,
      dailyChallengeCompletedDates: [],
      dailyCurriculumBonusDates: [],
      dailyTreasureClaimedDates: [],
      readSummaryIds: [],
      unlockedBadges: {},
      milestoneCertificates: [],
      attempts: [],
      askedStems: {},
      thankYouCertificateCode: null,
      thankYouCertificateIssuedAt: null,
    };
  }

  const evaluated = evaluateAndUnlockBadges(account);
  saveAccountState(evaluated.updatedAccount);
  try {
    localStorage.setItem(ACTIVE_ACCOUNT_KEY, accountKey);
  } catch {
    // Ignore
  }

  return {
    account: evaluated.updatedAccount,
    dailyBonusAwarded,
    isReturning,
    newlyUnlockedBadges: evaluated.newlyUnlockedBadges,
  };
}

export function logoutActiveAccount(): void {
  try {
    localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
  } catch {
    // Ignore
  }
}

export function recordQuizCompletionForAccount(
  account: StudentAccountState,
  attempt: QuizAttempt,
  newStems: string[]
): {
  updatedAccount: StudentAccountState;
  pointsEarned: number;
  newlyUnlockedBadges: BadgeId[];
} {
  const rates = getPointsRatesForPoints(account.points);
  const pointsEarned = attempt.score * rates.quizPerCorrect + rates.quizCompletion;
  const enrichedAttempt: QuizAttempt = {
    ...attempt,
    pointsEarned,
  };

  const prevStems = account.askedStems[attempt.subjectId] ?? [];
  const mergedStems = Array.from(new Set([...prevStems, ...newStems])).slice(-120);

  const nextState: StudentAccountState = {
    ...account,
    points: account.points + pointsEarned,
    attempts: [enrichedAttempt, ...account.attempts].slice(0, 60),
    askedStems: {
      ...account.askedStems,
      [attempt.subjectId]: mergedStems,
    },
  };

  const evaluated = evaluateAndUnlockBadges(nextState);
  saveAccountState(evaluated.updatedAccount);
  return {
    updatedAccount: evaluated.updatedAccount,
    pointsEarned,
    newlyUnlockedBadges: evaluated.newlyUnlockedBadges,
  };
}

export function recordDailyChallengeWinForAccount(
  account: StudentAccountState,
  dateKey: string
): { updatedAccount: StudentAccountState; pointsAwarded: number; newlyUnlockedBadges: BadgeId[] } {
  if (account.dailyChallengeCompletedDates.includes(dateKey)) {
    return { updatedAccount: account, pointsAwarded: 0, newlyUnlockedBadges: [] };
  }

  const pointsAwarded = getPointsRatesForPoints(account.points).dailyRiddle;
  const nextState: StudentAccountState = {
    ...account,
    points: account.points + pointsAwarded,
    dailyChallengeCompletedDates: [...account.dailyChallengeCompletedDates, dateKey].slice(-60),
  };

  const evaluated = evaluateAndUnlockBadges(nextState);
  saveAccountState(evaluated.updatedAccount);
  return {
    updatedAccount: evaluated.updatedAccount,
    pointsAwarded,
    newlyUnlockedBadges: evaluated.newlyUnlockedBadges,
  };
}

export function recordDailyCurriculumBonusWinForAccount(
  account: StudentAccountState,
  dateKey: string
): { updatedAccount: StudentAccountState; pointsAwarded: number; newlyUnlockedBadges: BadgeId[] } {
  if (account.dailyCurriculumBonusDates.includes(dateKey)) {
    return { updatedAccount: account, pointsAwarded: 0, newlyUnlockedBadges: [] };
  }

  const pointsAwarded = getPointsRatesForPoints(account.points).dailyCurriculum;
  const nextState: StudentAccountState = {
    ...account,
    points: account.points + pointsAwarded,
    dailyCurriculumBonusDates: [...account.dailyCurriculumBonusDates, dateKey].slice(-60),
  };

  const evaluated = evaluateAndUnlockBadges(nextState);
  saveAccountState(evaluated.updatedAccount);
  return {
    updatedAccount: evaluated.updatedAccount,
    pointsAwarded,
    newlyUnlockedBadges: evaluated.newlyUnlockedBadges,
  };
}

export function recordDailyTreasureClaimForAccount(
  account: StudentAccountState,
  dateKey: string
): { updatedAccount: StudentAccountState; pointsAwarded: number; newlyUnlockedBadges: BadgeId[] } {
  if (account.dailyTreasureClaimedDates.includes(dateKey)) {
    return { updatedAccount: account, pointsAwarded: 0, newlyUnlockedBadges: [] };
  }

  const pointsAwarded = getPointsRatesForPoints(account.points).dailyTreasure;
  const nextState: StudentAccountState = {
    ...account,
    points: account.points + pointsAwarded,
    dailyTreasureClaimedDates: [...account.dailyTreasureClaimedDates, dateKey].slice(-60),
  };

  const evaluated = evaluateAndUnlockBadges(nextState);
  saveAccountState(evaluated.updatedAccount);
  return {
    updatedAccount: evaluated.updatedAccount,
    pointsAwarded,
    newlyUnlockedBadges: evaluated.newlyUnlockedBadges,
  };
}

export function getAskedStemsForAccount(
  account: StudentAccountState | null,
  subjectId: SubjectId
): string[] {
  if (!account) return [];
  return account.askedStems[subjectId] ?? [];
}

export function generateVerificationCode(prefix = 'ABN'): string {
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${digits}`;
}

export function getAwardTier(score: number): 'gold' | 'silver' | 'bronze' | null {
  if (score >= 25) return 'gold';
  return null;
}

export function getAwardTitle(tier: 'gold' | 'silver' | 'bronze' | null): string {
  switch (tier) {
    case 'gold':
      return 'الجائزة الكبرى من مركز مصادر التعلم (بطل المعرفة)';
    case 'silver':
      return 'جائزة التفوق الفضية من مركز مصادر التعلم';
    case 'bronze':
      return 'جائزة التميز البرونزية من مركز مصادر التعلم';
    default:
      return '';
  }
}

export interface StudentNotificationItem {
  id: string;
  kind: 'absence' | 'progress' | 'subject_missing' | 'subject_low' | 'platform_new';
  title: string;
  message: string;
  actionSubject?: SubjectInfo;
  actionSectionId?: string;
}

export function buildStudentNotifications(account: StudentAccountState): StudentNotificationItem[] {
  const items: StudentNotificationItem[] = [];
  const today = getTodayDateKey();
  const level = getStudentLevel(account.points);
  const gradeSubjects = getSubjectsForGrade(account.profile.grade);

  if (account.daysAbsentSinceLastLogin >= 1) {
    items.push({
      id: 'notif_absence',
      kind: 'absence',
      title: `وينك عنا يا ${account.profile.name}؟`,
      message: `اشتقنا لتفاعلك! لاحظنا غيابك لمدة ${account.daysAbsentSinceLastLogin} ${
        account.daysAbsentSinceLastLogin === 1 ? 'يوم' : 'أيام'
      } عن المنصة. حافظ على دخولك اليومي حتى لا تفوتك مكافآت الـ 24 ساعة!`,
      actionSectionId: 'sanctuary-section',
    });
  }

  items.push({
    id: 'notif_progress',
    kind: 'progress',
    title: `تقدمك في المستوى الحالي (${level.title})`,
    message: `أنجزت ${level.tierPoints} من ${level.tierTarget} نقطة في مستوى ${level.title}؛ تبقّى لك ${level.pointsToNext} نقطة للارتقاء إلى "${level.nextTitle}" والحصول على شهادة الشكر!`,
    actionSectionId: 'subjects-section',
  });

  const riddleDone = account.dailyChallengeCompletedDates.includes(today);
  const curriculumDone = account.dailyCurriculumBonusDates.includes(today);
  const treasureDone = account.dailyTreasureClaimedDates.includes(today);
  const remainingRewards = [riddleDone, curriculumDone, treasureDone].filter((v) => !v).length;

  items.push({
    id: 'notif_new_today',
    kind: 'platform_new',
    title: 'جديد المنصة اليوم في ملجأ النقاط',
    message:
      remainingRewards > 0
        ? `نزلت اليوم تحديات ومكافآت جديدة صالحة لمدة 24 ساعة (${remainingRewards} مكافآت متبقية بانتظارك اليوم في ملجأ النقاط).`
        : 'أتممت جميع مكافآت الـ 24 ساعة لهذا اليوم! ترقّب التحديث القادم غداً.',
    actionSectionId: 'sanctuary-section',
  });

  for (const sub of gradeSubjects) {
    const subAttempts = account.attempts.filter((a) => a.subjectId === sub.id);
    const displayTitle = getSubjectDisplayTitle(sub, account.profile.grade);
    if (subAttempts.length === 0) {
      items.push({
        id: `notif_missing_${sub.id}`,
        kind: 'subject_missing',
        title: `مادة لم تُنجز بعد: ${displayTitle}`,
        message: `أنت ناقص في مادة ${displayTitle} — لم تخض أي اختبار فيها حتى الآن. ابدأ التحدي الآن واجمع النقاط!`,
        actionSubject: sub,
      });
    } else {
      const best = Math.max(...subAttempts.map((a) => a.score));
      if (best < 20) {
        items.push({
          id: `notif_low_${sub.id}`,
          kind: 'subject_low',
          title: `تنبيه تقوية في ${displayTitle}`,
          message: `أعلى نتيجة حققتها في ${displayTitle} هي ${best} من 25؛ تحتاج إلى مراجعة وتحدٍ جديد لرفع نسبة إتقانك.`,
          actionSubject: sub,
        });
      }
    }
  }

  return items;
}

export function buildHistorySummaryForMulhim(attempts: QuizAttempt[]): string {
  if (attempts.length === 0) {
    return 'لم يجرِ الطالب أي اختبار حتى الآن.';
  }

  const lines = attempts.slice(0, 8).map((a, idx) => {
    const weakTopics = Array.from(new Set(a.wrongAnswers.map((w) => w.topic))).slice(0, 5);
    const dateStr = new Date(a.timestamp).toLocaleDateString('ar-OM');
    return `${idx + 1}. مادة ${a.subjectName} (${a.grade}) — الدرجة: ${a.score}/${a.total} بتاريخ ${dateStr}${
      weakTopics.length > 0 ? ` — محاور تحتاج تعزيزاً: ${weakTopics.join('، ')}` : ' — أداء متميز دون أخطاء!'
    }`;
  });

  return lines.join('\n');
}

const TEACHER_SESSIONS_KEY = 'abn_lrc_teacher_sessions_v1';
const ACTIVE_TEACHER_KEY = 'abn_lrc_active_teacher_v1';

export function stripTeacherPrefix(raw: string): string {
  return raw
    .trim()
    .replace(/^(الأستاذ|الاستاذ|أستاذ|استاذ|أ\.|أ\/)\s+/u, '')
    .replace(/\s+/g, ' ');
}

export function validateTeacherName(rawInput: string): {
  valid: boolean;
  cleanName: string;
  wordCount: number;
  error?: string;
} {
  const cleanName = stripTeacherPrefix(rawInput);
  if (!cleanName) {
    return {
      valid: false,
      cleanName: '',
      wordCount: 0,
      error: 'يرجى كتابة اسم المعلم والقبيلة (كلمة أستاذ مضافة تلقائياً).',
    };
  }

  const words = cleanName.split(' ').filter((w) => w.length > 0);
  if (words.length < 2) {
    return {
      valid: false,
      cleanName,
      wordCount: words.length,
      error: 'يرجى كتابة الاسم الأول والقبيلة على الأقل (كلمتين أو أكثر).',
    };
  }

  const hasShort = words.some((w) => w.replace(/[^\p{L}]/gu, '').length < 2);
  if (hasShort) {
    return {
      valid: false,
      cleanName,
      wordCount: words.length,
      error: 'يرجى كتابة الاسم والقبيلة بحروف واضحة (حرفان على الأقل لكل كلمة).',
    };
  }

  return { valid: true, cleanName, wordCount: words.length };
}

export function buildClassroomSessionKey(
  teacher: Pick<TeacherProfile, 'name' | 'grade' | 'section' | 'period'>
): string {
  return `${stripTeacherPrefix(teacher.name)}|${teacher.grade}|${teacher.section}|${teacher.period}`;
}

function readAllClassroomSessions(): Record<string, ClassroomSessionState> {
  try {
    const raw = localStorage.getItem(TEACHER_SESSIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, ClassroomSessionState>)
      : {};
  } catch {
    return {};
  }
}

function writeAllClassroomSessions(sessions: Record<string, ClassroomSessionState>): void {
  try {
    localStorage.setItem(TEACHER_SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore quota errors
  }
}

export function loadActiveTeacherProfile(): TeacherProfile | null {
  try {
    const raw = localStorage.getItem(ACTIVE_TEACHER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as TeacherProfile;
  } catch {
    return null;
  }
}

export function saveActiveTeacherProfile(teacher: TeacherProfile): void {
  try {
    localStorage.setItem(ACTIVE_TEACHER_KEY, JSON.stringify(teacher));
  } catch {
    // Ignore
  }
}

export function createDefaultClassroomSession(teacher: TeacherProfile): ClassroomSessionState {
  return {
    sessionKey: buildClassroomSessionKey(teacher),
    teacher,
    teams: [
      { id: 'T1', name: 'مجموعة الصقور', score: 0, questionsAnswered: 0, accent: '#0B1F3A' },
      { id: 'T2', name: 'مجموعة النجوم', score: 0, questionsAnswered: 0, accent: '#0F4C5C' },
      { id: 'T3', name: 'مجموعة الرواد', score: 0, questionsAnswered: 0, accent: '#92400E' },
    ],
    currentRound: 1,
    maxRounds: 3,
    selectedTeamId: null,
    completedTurnsInRound: [],
    finished: false,
    updatedAt: Date.now(),
  };
}

export function loginOrRestoreClassroomSession(teacherInput: TeacherProfile): {
  session: ClassroomSessionState;
  restored: boolean;
} {
  const teacher: TeacherProfile = {
    ...teacherInput,
    name: stripTeacherPrefix(teacherInput.name),
  };
  saveActiveTeacherProfile(teacher);

  const key = buildClassroomSessionKey(teacher);
  const all = readAllClassroomSessions();
  const existing = all[key];

  if (existing) {
    const updatedExisting: ClassroomSessionState = {
      ...existing,
      teacher,
      updatedAt: Date.now(),
    };
    all[key] = updatedExisting;
    writeAllClassroomSessions(all);
    return { session: updatedExisting, restored: true };
  }

  const fresh = createDefaultClassroomSession(teacher);
  all[key] = fresh;
  writeAllClassroomSessions(all);
  return { session: fresh, restored: false };
}

export function saveClassroomSession(session: ClassroomSessionState): void {
  const all = readAllClassroomSessions();
  all[session.sessionKey] = {
    ...session,
    updatedAt: Date.now(),
  };
  writeAllClassroomSessions(all);
}

export function listSavedClassroomSessions(): ClassroomSessionState[] {
  const all = readAllClassroomSessions();
  return Object.values(all).sort((a, b) => b.updatedAt - a.updatedAt);
}
