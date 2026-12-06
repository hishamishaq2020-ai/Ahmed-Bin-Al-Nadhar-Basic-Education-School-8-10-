import {
  Award,
  BarChart3,
  Flame,
  Lock,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';
import { getSubjectsForGrade, getSubjectDisplayTitle } from '../data/subjects';
import type { BadgeId, StudentAccountState } from '../types';
import { BADGE_DEFINITIONS, getStudentLevel } from '../utils/storage';

interface PersonalStatsPanelProps {
  account: StudentAccountState;
  onInspectBadge: (badgeId: BadgeId) => void;
}

const BADGE_ICONS: Record<BadgeId, typeof Award> = {
  first_login: Star,
  streak_2: Flame,
  daily_solver: Zap,
  level_intermediate: Sparkles,
  level_pro: Award,
  perfect_score: Trophy,
};

export function PersonalStatsPanel({ account, onInspectBadge }: PersonalStatsPanelProps) {
  const { attempts, points, streakDays, unlockedBadges, milestoneCertificates } = account;
  const level = getStudentLevel(points);
  const gradeSubjects = getSubjectsForGrade(account.profile.grade);

  const subjectStats = gradeSubjects.map((sub) => {
    const subAttempts = attempts.filter((a) => a.subjectId === sub.id);
    const displayName = getSubjectDisplayTitle(sub, account.profile.grade);
    if (subAttempts.length === 0) {
      return {
        subject: sub,
        displayName,
        attemptsCount: 0,
        masteryPct: null as number | null,
        bestScore: null as number | null,
      };
    }
    const totalScore = subAttempts.reduce((acc, a) => acc + a.score, 0);
    const totalQuestions = subAttempts.reduce((acc, a) => acc + a.total, 0);
    const masteryPct = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;
    const bestScore = Math.max(...subAttempts.map((a) => a.score));
    return {
      subject: sub,
      displayName,
      attemptsCount: subAttempts.length,
      masteryPct,
      bestScore,
    };
  });

  const unlockedCount = Object.keys(unlockedBadges).length;

  return (
    <section
      id="stats-section"
      aria-labelledby="stats-heading"
      className="space-y-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="stats-heading" className="font-display text-2xl font-extrabold text-[#0B1F3A]">
            لوحة الإحصائيات الشخصية والأوسمة
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            نسبة إتقانك في كل مادة من مواد {account.profile.grade}، والأوسمة والشهادات التي حققتها.
          </p>
        </div>
        <div className="text-xs font-semibold text-[#0B1F3A]">
          المستوى الحالي: <span className="text-amber-700">{level.title}</span> · الأوسمة:{' '}
          <span className="tabular-nums">
            {unlockedCount}/{BADGE_DEFINITIONS.length}
          </span>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="text-xs font-medium text-slate-500">مجموع النقاط</div>
          <div className="font-display text-2xl font-extrabold text-[#0B1F3A] tabular-nums mt-1">
            {points}
          </div>
          <div className="text-[11px] text-amber-700 font-semibold mt-1">{level.title}</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="text-xs font-medium text-slate-500">الاختبارات المكتملة</div>
          <div className="font-display text-2xl font-extrabold text-[#0B1F3A] tabular-nums mt-1">
            {attempts.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">25 سؤالاً لكل اختبار</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="text-xs font-medium text-slate-500">أيام الدخول المتتالية</div>
          <div className="font-display text-2xl font-extrabold text-emerald-700 tabular-nums mt-1">
            {streakDays} {streakDays === 1 ? 'يوم' : 'أيام'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">دخول مستمر يومياً</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="text-xs font-medium text-slate-500">الشهادات والأوسمة</div>
          <div className="font-display text-2xl font-extrabold text-[#0B1F3A] tabular-nums mt-1">
            {milestoneCertificates.length + unlockedCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
            {milestoneCertificates.length} شهادة · {unlockedCount} وسام
          </div>
        </div>
      </div>

      {/* Subject Mastery (Full Width Clean Card) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#0B1F3A]" />
            <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
              نسبة الإتقان حسب المادة ({account.profile.grade})
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            تنبيهات المواد التي لم تخضها أو تحتاج تقوية تظهر في زر الإشعارات بالأعلى
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {subjectStats.map(({ subject, displayName, attemptsCount, masteryPct, bestScore }) => (
            <div key={subject.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="font-bold text-[#0B1F3A]">{displayName}</span>
                {masteryPct !== null ? (
                  <span className="text-slate-600 tabular-nums">
                    الإتقان: <strong className="text-[#0B1F3A]">{masteryPct}%</strong> · الأعلى:{' '}
                    {bestScore}/25 ({attemptsCount})
                  </span>
                ) : (
                  <span className="text-slate-400">لم تُختبر بعد</span>
                )}
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${masteryPct ?? 0}%`,
                    backgroundColor:
                      masteryPct !== null && masteryPct >= 80
                        ? '#059669'
                        : masteryPct !== null && masteryPct >= 50
                        ? '#D97706'
                        : '#0B1F3A',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Virtual Badges Grid (Clickable to open celebratory name plaque & screenshot) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-600" />
            <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
              الأوسمة المكتسبة ({unlockedCount} من {BADGE_DEFINITIONS.length})
            </h3>
          </div>
          <span className="text-xs text-slate-500">اضغط على أي وسام مفتوح لتصويره أو حفظه باسمك</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BADGE_DEFINITIONS.map((badge) => {
            const Icon = BADGE_ICONS[badge.id];
            const unlockedAt = unlockedBadges[badge.id];
            const isUnlocked = Boolean(unlockedAt);

            return (
              <button
                key={badge.id}
                type="button"
                disabled={!isUnlocked}
                onClick={() => isUnlocked && onInspectBadge(badge.id)}
                className={`flex items-start gap-3.5 rounded-xl border p-4 text-right transition-all ${
                  isUnlocked
                    ? 'border-amber-300 bg-amber-50/50 hover:border-[#0B1F3A] hover:shadow-xs cursor-pointer'
                    : 'border-slate-200 bg-slate-50/60 opacity-70 cursor-not-allowed'
                }`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    isUnlocked ? 'bg-[#0B1F3A] text-amber-400' : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {isUnlocked ? <Icon className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                </div>
                <div className="space-y-1 min-w-0">
                  <h4 className="font-display text-sm font-bold text-[#0B1F3A]">{badge.title}</h4>
                  <p className="text-xs leading-relaxed text-slate-600">{badge.description}</p>
                  <p className="text-[11px] font-semibold">
                    {isUnlocked ? (
                      <span className="text-emerald-700">
                        مفتوح ({new Date(unlockedAt!).toLocaleDateString('ar-OM')}) · اضغط للعرض
                      </span>
                    ) : (
                      <span className="text-slate-400">مغلق — واصل التقدم لفتحه</span>
                    )}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
