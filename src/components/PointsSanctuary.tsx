import { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Gift,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  getDailyChallengeForDate,
  getDailyCurriculumBonusForDate,
  getTodayDateKey,
} from '../data/dailyChallenges';
import type { StudentAccountState } from '../types';
import { getPointsRatesForPoints, getStudentLevel } from '../utils/storage';

interface PointsSanctuaryProps {
  account: StudentAccountState;
  onSolveRiddle: (dateKey: string) => void;
  onSolveCurriculumBonus: (dateKey: string) => void;
  onClaimTreasure: (dateKey: string) => void;
}

const LETTERS = ['أ', 'ب', 'ج', 'د'];

function getTimeUntilMidnightAr(): string {
  const now = new Date();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
  const diffMs = Math.max(0, tomorrow.getTime() - now.getTime());
  const hrs = Math.floor(diffMs / 3600000);
  const mins = Math.floor((diffMs % 3600000) / 60000);
  return `${hrs} ساعة و ${mins} دقيقة`;
}

export function PointsSanctuary({
  account,
  onSolveRiddle,
  onSolveCurriculumBonus,
  onClaimTreasure,
}: PointsSanctuaryProps) {
  const todayKey = getTodayDateKey();
  const riddle = getDailyChallengeForDate(todayKey);
  const curriculumBonus = getDailyCurriculumBonusForDate(todayKey);

  const riddleDone = account.dailyChallengeCompletedDates.includes(todayKey);
  const curriculumDone = account.dailyCurriculumBonusDates.includes(todayKey);
  const treasureDone = account.dailyTreasureClaimedDates.includes(todayKey);

  const rates = getPointsRatesForPoints(account.points);
  const level = getStudentLevel(account.points);

  const [countdownText, setCountdownText] = useState(() => getTimeUntilMidnightAr());
  const [riddlePick, setRiddlePick] = useState<number | null>(
    riddleDone ? riddle.correctIndex : null
  );
  const [riddleWrong, setRiddleWrong] = useState(false);

  const [currPick, setCurrPick] = useState<number | null>(
    curriculumDone ? curriculumBonus.correctIndex : null
  );
  const [currWrong, setCurrWrong] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdownText(getTimeUntilMidnightAr());
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  const handleRiddlePick = (idx: number) => {
    if (riddleDone) return;
    setRiddlePick(idx);
    if (idx === riddle.correctIndex) {
      setRiddleWrong(false);
      onSolveRiddle(todayKey);
    } else {
      setRiddleWrong(true);
    }
  };

  const handleCurrPick = (idx: number) => {
    if (curriculumDone) return;
    setCurrPick(idx);
    if (idx === curriculumBonus.correctIndex) {
      setCurrWrong(false);
      onSolveCurriculumBonus(todayKey);
    } else {
      setCurrWrong(true);
    }
  };

  const totalEarnedHereToday = [riddleDone, curriculumDone, treasureDone].filter(Boolean).length;

  return (
    <section
      id="sanctuary-section"
      aria-labelledby="sanctuary-heading"
      className="space-y-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-amber-700">
            <span>ملجأ النقاط والمكافآت اليومية</span>
            <span aria-hidden="true">·</span>
            <span>نظام الـ 24 ساعة المتجدد</span>
          </div>
          <h2 id="sanctuary-heading" className="font-display text-2xl font-extrabold text-[#0B1F3A]">
            تحديات ومكافآت اليوم ({totalEarnedHereToday} / 3 منجزة)
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            تنزل هنا يومياً أسئلة ومكافآت جديدة كل 24 ساعة لمساعدتك على التقدم من{' '}
            <strong>{level.title}</strong> نحو المستوى التالي (نظام النقاط الحالي: {rates.difficultyLabel}).
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900">
          <CalendarClock className="h-4 w-4 text-amber-700 shrink-0" />
          <span>التجديد القادم بعد: {countdownText}</span>
        </div>
      </div>

      {/* Card 1: 24-Hour Daily Treasure Claim */}
      <div className="rounded-2xl border border-amber-300 bg-gradient-to-l from-amber-50 via-white to-white p-5 sm:p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B1F3A] text-amber-400 shrink-0">
            <Gift className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-display text-base sm:text-lg font-extrabold text-[#0B1F3A]">
              مكافأة الـ 24 ساعة السريعة (+{rates.dailyTreasure} نقطة)
            </h3>
            <p className="text-xs text-slate-600">
              {treasureDone
                ? 'تم استلام مكافأة الصندوق اليومي! عُد غداً بعد انتهاء الـ 24 ساعة لفتح مكافأة جديدة.'
                : 'هدية تحفيزية يومية تتجدد كل 24 ساعة عند دخولك إلى ملجأ النقاط.'}
            </p>
          </div>
        </div>

        {treasureDone ? (
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-extrabold text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>تم الاستلام اليوم</span>
          </span>
        ) : (
          <button
            type="button"
            onClick={() => onClaimTreasure(todayKey)}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-3 text-xs sm:text-sm font-extrabold text-white hover:bg-amber-700 transition-colors cursor-pointer whitespace-nowrap shadow-xs"
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>استلم +{rates.dailyTreasure} نقطة الآن</span>
          </button>
        )}
      </div>

      {/* Cards 2 & 3: Daily Riddle + Omani Curriculum Daily Question */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Daily Brain Riddle */}
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700 shrink-0">
                  <Zap className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-amber-700">{riddle.category}</div>
                  <h3 className="font-display text-base font-extrabold text-[#0B1F3A]">
                    لغز اليوم (+{rates.dailyRiddle} نقطة)
                  </h3>
                </div>
              </div>
              {riddleDone && (
                <span className="text-xs font-extrabold text-emerald-700 inline-flex items-center gap-1">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>مكتمل</span>
                </span>
              )}
            </div>

            <p className="text-sm font-semibold leading-relaxed text-[#0B1F3A]">{riddle.question}</p>

            <div className="space-y-2">
              {riddle.options.map((opt, idx) => {
                const isCorrect = idx === riddle.correctIndex;
                const isSelected = riddlePick === idx;
                let style = 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-[#0B1F3A] hover:bg-white';
                if (riddleDone) {
                  style = isCorrect
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold'
                    : 'border-slate-200 bg-slate-50/40 text-slate-400';
                } else if (riddleWrong && isSelected) {
                  style = 'border-red-500 bg-red-50 text-red-950';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={riddleDone}
                    onClick={() => handleRiddlePick(idx)}
                    className={`w-full flex items-center gap-3 rounded-xl border p-3 text-right text-xs sm:text-sm transition-colors ${
                      riddleDone ? 'cursor-default' : 'cursor-pointer'
                    } ${style}`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-white text-[11px] font-bold text-[#0B1F3A]">
                      {LETTERS[idx]}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {riddleWrong && !riddleDone && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-800">
              <XCircle className="h-4 w-4 shrink-0" />
              <span>محاولة غير موفقة، فكّر وجرّب خياراً آخر للفوز بـ +{rates.dailyRiddle} نقطة!</span>
            </div>
          )}

          {riddleDone && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-950">
              <strong className="text-emerald-800">التوضيح: </strong>
              {riddle.explanation}
            </div>
          )}
        </article>

        {/* Daily Omani Curriculum Bonus Question */}
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-[#0B1F3A] shrink-0">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-sky-800">{curriculumBonus.category}</div>
                  <h3 className="font-display text-base font-extrabold text-[#0B1F3A]">
                    سؤال المنهج العُماني اليومي (+{rates.dailyCurriculum} نقطة)
                  </h3>
                </div>
              </div>
              {curriculumDone && (
                <span className="text-xs font-extrabold text-emerald-700 inline-flex items-center gap-1">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>مكتمل</span>
                </span>
              )}
            </div>

            <p className="text-sm font-semibold leading-relaxed text-[#0B1F3A]">
              {curriculumBonus.question}
            </p>

            <div className="space-y-2">
              {curriculumBonus.options.map((opt, idx) => {
                const isCorrect = idx === curriculumBonus.correctIndex;
                const isSelected = currPick === idx;
                let style = 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-[#0B1F3A] hover:bg-white';
                if (curriculumDone) {
                  style = isCorrect
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold'
                    : 'border-slate-200 bg-slate-50/40 text-slate-400';
                } else if (currWrong && isSelected) {
                  style = 'border-red-500 bg-red-50 text-red-950';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={curriculumDone}
                    onClick={() => handleCurrPick(idx)}
                    className={`w-full flex items-center gap-3 rounded-xl border p-3 text-right text-xs sm:text-sm transition-colors ${
                      curriculumDone ? 'cursor-default' : 'cursor-pointer'
                    } ${style}`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-white text-[11px] font-bold text-[#0B1F3A]">
                      {LETTERS[idx]}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {currWrong && !curriculumDone && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-800">
              <XCircle className="h-4 w-4 shrink-0" />
              <span>إجابة غير صحيحة، راجع المعلومة وجرّب خياراً آخر!</span>
            </div>
          )}

          {curriculumDone && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-950">
              <strong className="text-emerald-800">التوضيح العلمي: </strong>
              {curriculumBonus.explanation}
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
