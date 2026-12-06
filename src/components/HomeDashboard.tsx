import {
  Calculator,
  FlaskConical,
  BookOpen,
  Languages,
  Globe,
  MoonStar,
  Cpu,
  Compass,
  Atom,
  Zap,
  Microscope,
  Briefcase,
  ArrowLeft,
  Trophy,
  History,
  Award,
  Sparkles,
  CheckCircle2,
  X,
  Flame,
  Bell,
} from 'lucide-react';
import { getSubjectsForGrade } from '../data/subjects';
import type { BadgeId, StudentAccountState, SubjectId, SubjectInfo } from '../types';
import {
  buildStudentNotifications,
  getAwardTitle,
  getPointsRatesForPoints,
  getStudentLevel,
} from '../utils/storage';
import { PointsSanctuary } from './PointsSanctuary';
import { PersonalStatsPanel } from './PersonalStatsPanel';
import { MulhimChat } from './MulhimChat';

interface HomeDashboardProps {
  account: StudentAccountState;
  dailyBonusAmount: number;
  onDismissDailyBonus: () => void;
  pointsToast: string | null;
  onStartQuiz: (subject: SubjectInfo) => void;
  onSolveRiddle: (dateKey: string) => void;
  onSolveCurriculumBonus: (dateKey: string) => void;
  onClaimTreasure: (dateKey: string) => void;
  onOpenThankYouCert: () => void;
  onOpenNotifications: () => void;
  onOpenBadgesVault: () => void;
  onInspectBadge: (badgeId: BadgeId) => void;
  pendingMulhimPrompt: string | null;
  onConsumePendingMulhimPrompt: () => void;
}

const SUBJECT_ICONS: Record<SubjectId, typeof Calculator> = {
  math: Calculator,
  science: FlaskConical,
  chemistry: Atom,
  physics: Zap,
  biology: Microscope,
  arabic: BookOpen,
  english: Languages,
  social: Globe,
  islamic: MoonStar,
  it: Cpu,
  career: Briefcase,
  life: Compass,
};

export function HomeDashboard({
  account,
  dailyBonusAmount,
  onDismissDailyBonus,
  pointsToast,
  onStartQuiz,
  onSolveRiddle,
  onSolveCurriculumBonus,
  onClaimTreasure,
  onOpenThankYouCert,
  onOpenNotifications,
  onOpenBadgesVault,
  onInspectBadge,
  pendingMulhimPrompt,
  onConsumePendingMulhimPrompt,
}: HomeDashboardProps) {
  const { profile, points, streakDays, attempts, milestoneCertificates } = account;

  const level = getStudentLevel(points);
  const rates = getPointsRatesForPoints(points);
  const gradeSubjects = getSubjectsForGrade(profile.grade);
  const notifications = buildStudentNotifications(account);

  const progressPct = Math.min(100, Math.round((level.tierPoints / level.tierTarget) * 100));
  const awardsCount = attempts.filter((a) => a.score >= 25).length;

  const getSubjectBest = (subjectId: SubjectId) => {
    const subAttempts = attempts.filter((a) => a.subjectId === subjectId);
    if (subAttempts.length === 0) return null;
    return Math.max(...subAttempts.map((a) => a.score));
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 space-y-8">
      {/* Absence Alert or Daily Login Bonus Banner */}
      {account.daysAbsentSinceLastLogin >= 1 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-3.5 text-sm font-bold text-amber-950 shadow-xs">
          <div className="flex items-center gap-2.5">
            <Bell className="h-5 w-5 text-amber-600 shrink-0" />
            <span>
              وينك عنا يا {profile.name}؟ غبت {account.daysAbsentSinceLastLogin}{' '}
              {account.daysAbsentSinceLastLogin === 1 ? 'يوم' : 'أيام'}! أهلاً بعودتك — تفقد
              الإشعارات ومكافآت الـ 24 ساعة اليوم.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenNotifications}
            className="rounded-xl bg-[#0B1F3A] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#132B4D] cursor-pointer whitespace-nowrap"
          >
            فتح الإشعارات ({notifications.length})
          </button>
        </div>
      )}

      {dailyBonusAmount > 0 && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-emerald-300 bg-emerald-50 px-5 py-3.5 text-sm font-bold text-emerald-900 shadow-xs">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <span>
              تم تسجيل دخولك اليومي بنجاح وإضافة{' '}
              <span className="tabular-nums">+{dailyBonusAmount} نقطة</span> حسب مستواك ({level.title})!
            </span>
          </div>
          <button
            type="button"
            onClick={onDismissDailyBonus}
            aria-label="إغلاق إشعار النقاط اليومية"
            className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {pointsToast && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-3 text-sm font-bold text-amber-950 shadow-xs"
        >
          <Sparkles className="h-5 w-5 text-amber-600 shrink-0" />
          <span>{pointsToast}</span>
        </div>
      )}

      {/* Multi-Stage Leveling Progress Bar (مبتدئ -> متوسط -> محترف, 1000 pts per stage) */}
      <section
        aria-label="شريط التقدم نحو المستوى التالي وشهادة الشكر الفورية"
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-amber-700">
              <span>المستوى الحالي: {level.title}</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-600">نظام الكسب: {rates.difficultyLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <Flame className="h-3.5 w-3.5" />
                <span>سلسلة الدخول: {streakDays} {streakDays === 1 ? 'يوم' : 'أيام'}</span>
              </span>
            </div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0B1F3A]">
              تقدّم نحو مستوى "{level.nextTitle}" وشهادة الشكر الفورية (تبقّى لك {level.pointsToNext}{' '}
              نقطة)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="text-left">
              <div className="text-[11px] font-semibold text-slate-500">تقدم هذه المرحلة</div>
              <div className="font-display text-2xl font-extrabold text-[#0B1F3A] tabular-nums">
                {level.tierPoints}{' '}
                <span className="text-sm font-bold text-slate-500">/ 1000 نقطة</span>
              </div>
            </div>

            {milestoneCertificates.length > 0 && (
              <button
                type="button"
                onClick={onOpenThankYouCert}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-amber-700 transition-colors cursor-pointer whitespace-nowrap shadow-xs"
              >
                <Award className="h-4 w-4 shrink-0" />
                <span>استلم شهادة الشكر ({milestoneCertificates.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* 3-Stage Stepper: مبتدئ -> متوسط -> محترف */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'beginner', label: '1. مبتدئ (أول 1000 نقطة)', threshold: 0 },
            { id: 'intermediate', label: '2. متوسط (ثاني 1000 نقطة)', threshold: 1000 },
            { id: 'pro', label: '3. محترف (تحدي النخبة المستمر)', threshold: 2000 },
          ].map((stage) => {
            const isCurrent = level.tierId === stage.id;
            const isPassed =
              (stage.id === 'beginner' && points >= 1000) ||
              (stage.id === 'intermediate' && points >= 2000);
            return (
              <div
                key={stage.id}
                className={`rounded-xl border px-3 py-2 text-center text-[11px] sm:text-xs font-bold transition-colors ${
                  isCurrent
                    ? 'border-amber-500 bg-amber-50 text-[#0B1F3A]'
                    : isPassed
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-50 text-slate-400'
                }`}
              >
                {isPassed ? `✓ ${stage.label}` : stage.label}
              </div>
            );
          })}
        </div>

        <div className="space-y-2">
          <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-l from-amber-500 to-emerald-600 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-slate-600">
            <span>
              نقاطك في هذا المستوى: +{rates.dailyLogin} دخول يومي · +{rates.quizPerCorrect} لكل
              إجابة صحيحة · +{rates.quizCompletion} إتمام اختبار · +{rates.dailyRiddle} لغز اليوم
            </span>
            <span className="font-bold text-[#0B1F3A] tabular-nums">
              الإجمالي الكلي: {points} نقطة ({progressPct}%)
            </span>
          </div>
        </div>
      </section>

      {/* Prominent Welcome Banner */}
      <section className="rounded-2xl border border-slate-200 bg-[#0B1F3A] p-6 sm:p-8 text-white shadow-sm">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-white p-1.5">
              <img
                src="/assets/aistudio/image_f3c8f827_341f4b09.jpg"
                alt="شعار مدرسة أحمد بن النظر للتعليم الأساسي 5-10"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-amber-300">
                منصة التحدي الذكية · مركز مصادر التعلم بمدرسة أحمد بن النظر
              </p>
              <h1 className="font-display text-xl sm:text-2xl lg:text-3xl font-extrabold leading-snug text-white">
                مرحباً بك يا {profile.name} - المقيد بالصف {profile.grade} / شعبة {profile.section}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-300">
                <span>
                  المستوى: <strong className="text-amber-300">{level.title}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenBadgesVault}
                  className="text-emerald-300 hover:underline font-semibold cursor-pointer"
                >
                  عرض خزانة الأوسمة والشهادات ({milestoneCertificates.length} شهادة)
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 border-t border-white/15 pt-4 lg:border-t-0 lg:border-r lg:border-white/15 lg:pr-8 lg:pt-0 text-sm shrink-0">
            <div>
              <div className="text-xs text-slate-300">مجموع النقاط</div>
              <div className="font-display text-2xl font-extrabold text-amber-400 tabular-nums">
                {points}
              </div>
            </div>
            <div className="h-8 w-px bg-white/15" aria-hidden="true" />
            <div>
              <div className="text-xs text-slate-300">الاختبارات المنجزة</div>
              <div className="font-display text-2xl font-extrabold text-white tabular-nums">
                {attempts.length}
              </div>
            </div>
            <div className="h-8 w-px bg-white/15" aria-hidden="true" />
            <div>
              <div className="text-xs text-slate-300">أبطال 25/25</div>
              <div className="font-display text-2xl font-extrabold text-emerald-400 tabular-nums">
                {awardsCount}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 24-Hour Points Sanctuary (Daily Riddle + Omani Curriculum Daily Question + 24h Treasure) */}
      <PointsSanctuary
        account={account}
        onSolveRiddle={onSolveRiddle}
        onSolveCurriculumBonus={onSolveCurriculumBonus}
        onClaimTreasure={onClaimTreasure}
      />

      {/* Omani Curriculum Subjects (Grade-Aware: 5-8 Science, 9-10 Physics/Chem/Bio, 10 Career & Entrepreneurship) */}
      <section id="subjects-section" aria-labelledby="subjects-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="subjects-heading" className="font-display text-2xl font-extrabold text-[#0B1F3A]">
              المواد الدراسية ({profile.grade} · المنهج العُماني)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              أسئلة مستمدة مباشرة من كتب وزارة التربية والتعليم بسلطنة عُمان لـ {profile.grade} (+
              {rates.quizPerCorrect} نقطة لكل إجابة صحيحة و+{rates.quizCompletion} عند الإتمام).
            </p>
          </div>
          <div className="text-xs font-medium text-slate-500">
            {gradeSubjects.length} مواد دراسية · شرط الجائزة الكبرى 25 / 25
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {gradeSubjects.map((subject) => {
            const Icon = SUBJECT_ICONS[subject.id];
            const subjectBest = getSubjectBest(subject.id);
            const subtitle = subject.subtitle?.[profile.grade];

            return (
              <button
                key={subject.id}
                type="button"
                onClick={() => onStartQuiz(subject)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-right shadow-xs hover:border-[#0B1F3A] hover:shadow-md transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F3A]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-white shrink-0"
                      style={{ backgroundColor: subject.accentHex }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    {subjectBest !== null && (
                      <span className="text-xs font-semibold text-slate-600 tabular-nums">
                        أعلى درجة: {subjectBest}/25
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-lg font-bold text-[#0B1F3A] group-hover:text-amber-700 transition-colors">
                    {subject.name}
                  </h3>
                  {subtitle && (
                    <div className="text-xs font-bold text-amber-700 mt-0.5">{subtitle}</div>
                  )}
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-2">
                    {subject.shortDesc[profile.grade] ?? ''}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#0B1F3A]">
                  <span>25 سؤالاً · وقت مفتوح</span>
                  <span className="inline-flex items-center gap-1 text-amber-700 group-hover:-translate-x-0.5 transition-transform">
                    <span>ابدأ التحدي</span>
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Personal Analytics & Clickable Badges Dashboard */}
      <PersonalStatsPanel account={account} onInspectBadge={onInspectBadge} />

      {/* Mulhim AI Assistant (Home Hub Only) */}
      <MulhimChat
        student={profile}
        attempts={attempts}
        pendingPrompt={pendingMulhimPrompt}
        onConsumePendingPrompt={onConsumePendingMulhimPrompt}
      />

      {/* Attempt History */}
      {attempts.length > 0 && (
        <section id="history-section" aria-labelledby="history-heading" className="space-y-4">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-[#0B1F3A]" />
            <h2 id="history-heading" className="font-display text-xl font-bold text-[#0B1F3A]">
              سجل المحاولات والشهادات الموثقة
            </h2>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-right text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">المادة</th>
                  <th className="px-4 py-3">الصف</th>
                  <th className="px-4 py-3">الدرجة</th>
                  <th className="px-4 py-3">النقاط المكتسبة</th>
                  <th className="px-4 py-3">النتيجة والجائزة</th>
                  <th className="px-4 py-3">كود التحقق</th>
                  <th className="px-4 py-3">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attempts.slice(0, 12).map((att) => (
                  <tr key={att.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-semibold text-[#0B1F3A]">{att.subjectName}</td>
                    <td className="px-4 py-3 text-slate-600">{att.grade}</td>
                    <td className="px-4 py-3 font-bold tabular-nums text-[#0B1F3A]">
                      {att.score} / {att.total}
                    </td>
                    <td className="px-4 py-3 font-bold tabular-nums text-emerald-700">
                      +{att.pointsEarned ?? 0}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {att.score >= 25 && att.awardTier ? (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                          <Trophy className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                          <span>{getAwardTitle(att.awardTier)}</span>
                        </span>
                      ) : (
                        <span className="text-slate-500">محاولة تدريبية (شرط الجائزة 25 / 25)</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#0B1F3A] tabular-nums">
                      {att.verificationCode ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 tabular-nums">
                      {new Date(att.timestamp).toLocaleDateString('ar-OM')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
