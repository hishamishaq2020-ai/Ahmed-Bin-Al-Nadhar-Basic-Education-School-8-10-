import { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Users,
  Trophy,
  Plus,
  Minus,
  Trash2,
  Sparkles,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  Award,
  RefreshCw,
  LogOut,
  Disc3,
} from 'lucide-react';
import {
  PERIOD_MAP,
  SUBJECT_MAP,
  getSubjectDisplayTitle,
  getSubjectsForGrade,
} from '../data/subjects';
import { buildFallbackQuiz } from '../data/fallbackQuestions';
import type {
  ClassroomSessionState,
  ClassroomTeamState,
  QuizQuestion,
  SubjectId,
} from '../types';
import {
  createDefaultClassroomSession,
  saveClassroomSession,
} from '../utils/storage';
import { ConfettiCanvas } from './ConfettiCanvas';
import { TeacherCertificateModal } from './TeacherCertificateModal';

interface ClassroomCompetitionProps {
  initialSession: ClassroomSessionState;
  onChangeTeacherSession: () => void;
}

const TEAM_ACCENTS = ['#0B1F3A', '#0F4C5C', '#92400E', '#065F46', '#7C2D12', '#1E3A8A'];
const DEFAULT_GROUP_NAMES = [
  'مجموعة الصقور',
  'مجموعة النجوم',
  'مجموعة الرواد',
  'مجموعة الإبداع',
  'مجموعة الأمل',
  'مجموعة القمة',
];
const TIMER_PRESETS = [15, 30, 45, 60];
const LETTERS = ['أ', 'ب', 'ج', 'د'];
const MAX_ROUNDS = 3;

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.1) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore Web Audio failures
  }
}

export function ClassroomCompetition({
  initialSession,
  onChangeTeacherSession,
}: ClassroomCompetitionProps) {
  const [session, setSession] = useState<ClassroomSessionState>(initialSession);
  const [showTeacherCert, setShowTeacherCert] = useState(false);

  // Sync session when initialSession changes (e.g., teacher logs into another class)
  useEffect(() => {
    setSession(initialSession);
    setBoardQuestion(null);
    setRevealAnswer(false);
    setWheelAngle(0);
    setIsSpinning(false);
    setShowResultsScreen(initialSession.finished);
  }, [initialSession]);

  // Persist session to localStorage whenever it updates
  useEffect(() => {
    saveClassroomSession(session);
  }, [session]);

  const { teacher, teams, currentRound, selectedTeamId, completedTurnsInRound } = session;
  const periodInfo = PERIOD_MAP[teacher.period];
  const gradeSubjects = getSubjectsForGrade(teacher.grade);
  const subjectInfo = SUBJECT_MAP[teacher.subjectId] ?? gradeSubjects[0];
  const subjectDisplayName = subjectInfo
    ? getSubjectDisplayTitle(subjectInfo, teacher.grade)
    : '';

  // Spinning wheel state
  const [wheelAngle, setWheelAngle] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const spinTimeoutRef = useRef<number | null>(null);

  // Countdown Timer state
  const [durationSec, setDurationSec] = useState(30);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Active Board Question state
  const [askedStems, setAskedStems] = useState<string[]>([]);
  const [boardQuestion, setBoardQuestion] = useState<QuizQuestion | null>(null);
  const [revealOptions, setRevealOptions] = useState(true);
  const [revealAnswer, setRevealAnswer] = useState(false);

  // End-of-class results screen
  const [showResultsScreen, setShowResultsScreen] = useState(initialSession.finished);

  useEffect(() => {
    return () => {
      if (spinTimeoutRef.current !== null) {
        window.clearTimeout(spinTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isTimerRunning) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setIsTimerRunning(false);
          playTone(720, 0.45, 'triangle', 0.14);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isTimerRunning]);

  // Helper to draw a fresh non-repeated question for the selected grade & subject
  const drawQuestion = (subjId: SubjectId = teacher.subjectId) => {
    const bank = buildFallbackQuiz(subjId, teacher.grade, askedStems);
    const chosen = bank[Math.floor(Math.random() * bank.length)];
    if (chosen) {
      setAskedStems((prev) => [...prev, chosen.question].slice(-50));
      setBoardQuestion(chosen);
      setRevealAnswer(false);
      setRevealOptions(true);
      setIsTimerRunning(false);
      setTimeLeft(durationSec);
    }
  };

  // Determine which groups are still eligible in the current round
  const eligibleTeams = teams.filter(
    (t) => !completedTurnsInRound.includes(t.id) && t.questionsAnswered < MAX_ROUNDS
  );
  const allRoundsCompleted = teams.every((t) => t.questionsAnswered >= MAX_ROUNDS);
  const selectedTeam = teams.find((t) => t.id === selectedTeamId) ?? null;

  const totalExpectedQuestions = teams.length * MAX_ROUNDS;
  const totalAnsweredQuestions = teams.reduce((acc, t) => acc + t.questionsAnswered, 0);
  const remainingQuestions = Math.max(0, totalExpectedQuestions - totalAnsweredQuestions);

  // Spin the wheel to pick a group for the current turn
  const handleSpinWheel = () => {
    if (isSpinning || allRoundsCompleted || eligibleTeams.length === 0) return;

    const picked = eligibleTeams[Math.floor(Math.random() * eligibleTeams.length)];
    const pickedIndex = teams.findIndex((t) => t.id === picked.id);
    if (pickedIndex < 0) return;

    const sliceDeg = 360 / teams.length;
    const sliceCenterClockDeg = (pickedIndex + 0.5) * sliceDeg;
    const jitter = (Math.random() - 0.5) * sliceDeg * 0.35;
    const targetMod = (360 - ((sliceCenterClockDeg + jitter) % 360) + 360) % 360;
    const currentMod = ((wheelAngle % 360) + 360) % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    const nextAngle = wheelAngle + 5 * 360 + delta;

    setIsSpinning(true);
    setWheelAngle(nextAngle);
    playTone(440, 0.12, 'sine', 0.08);

    if (spinTimeoutRef.current !== null) {
      window.clearTimeout(spinTimeoutRef.current);
    }

    spinTimeoutRef.current = window.setTimeout(() => {
      setIsSpinning(false);
      playTone(880, 0.28, 'triangle', 0.12);
      setSession((prev) => ({
        ...prev,
        selectedTeamId: picked.id,
      }));
      drawQuestion();
    }, 2800);
  };

  // Record turn result (+1 for correct, 0 for wrong)
  const handleRecordTurn = (isCorrect: boolean) => {
    if (!selectedTeam) return;

    const updatedTeams = teams.map((t) => {
      if (t.id !== selectedTeam.id) return t;
      return {
        ...t,
        score: isCorrect ? t.score + 1 : t.score,
        questionsAnswered: Math.min(MAX_ROUNDS, t.questionsAnswered + 1),
      };
    });

    const nextCompletedInRound = Array.from(new Set([...completedTurnsInRound, selectedTeam.id]));
    const roundDone = updatedTeams.every(
      (t) => nextCompletedInRound.includes(t.id) || t.questionsAnswered >= MAX_ROUNDS
    );

    let nextRound = currentRound;
    let resetRoundList = nextCompletedInRound;
    let isNowFinished = false;

    if (roundDone) {
      if (currentRound < MAX_ROUNDS) {
        nextRound = currentRound + 1;
        resetRoundList = [];
      } else {
        isNowFinished = true;
      }
    }

    setIsTimerRunning(false);
    if (isCorrect) {
      playTone(987, 0.25, 'sine', 0.12);
    } else {
      playTone(260, 0.25, 'sawtooth', 0.06);
    }

    setSession((prev) => ({
      ...prev,
      teams: updatedTeams,
      currentRound: nextRound,
      completedTurnsInRound: resetRoundList,
      selectedTeamId: null,
      finished: isNowFinished,
    }));
  };

  // Group management
  const handleAddTeam = () => {
    if (teams.length >= 6) return;
    const nextIdx = teams.length;
    const newTeam: ClassroomTeamState = {
      id: `T_${Date.now()}`,
      name: DEFAULT_GROUP_NAMES[nextIdx] ?? `المجموعة ${nextIdx + 1}`,
      score: 0,
      questionsAnswered: 0,
      accent: TEAM_ACCENTS[nextIdx % TEAM_ACCENTS.length],
    };
    setSession((prev) => ({
      ...prev,
      teams: [...prev.teams, newTeam],
      finished: false,
    }));
  };

  const handleRemoveTeam = (teamId: string) => {
    if (teams.length <= 2) return;
    setSession((prev) => ({
      ...prev,
      teams: prev.teams.filter((t) => t.id !== teamId),
      selectedTeamId: prev.selectedTeamId === teamId ? null : prev.selectedTeamId,
      completedTurnsInRound: prev.completedTurnsInRound.filter((id) => id !== teamId),
    }));
  };

  const handleRenameTeam = (teamId: string, newName: string) => {
    setSession((prev) => ({
      ...prev,
      teams: prev.teams.map((t) => (t.id === teamId ? { ...t, name: newName } : t)),
    }));
  };

  const handleAdjustTeamScore = (teamId: string, delta: number) => {
    setSession((prev) => ({
      ...prev,
      teams: prev.teams.map((t) =>
        t.id === teamId ? { ...t, score: Math.max(0, t.score + delta) } : t
      ),
    }));
  };

  const handleSubjectChange = (newSubjectId: SubjectId) => {
    setSession((prev) => ({
      ...prev,
      teacher: { ...prev.teacher, subjectId: newSubjectId },
    }));
    if (boardQuestion) {
      drawQuestion(newSubjectId);
    }
  };

  const handleRestartClassCompetition = () => {
    const fresh = createDefaultClassroomSession(teacher);
    // Preserve custom group names
    fresh.teams = teams.map((t, idx) => ({
      ...t,
      score: 0,
      questionsAnswered: 0,
      accent: TEAM_ACCENTS[idx % TEAM_ACCENTS.length],
    }));
    setSession(fresh);
    setBoardQuestion(null);
    setRevealAnswer(false);
    setIsTimerRunning(false);
    setTimeLeft(durationSec);
    setShowResultsScreen(false);
  };

  const handleShowResults = () => {
    setIsTimerRunning(false);
    setSession((prev) => ({ ...prev, finished: true }));
    setShowResultsScreen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Compute sorted leaderboard
  const rankedTeams = [...teams].sort((a, b) => b.score - a.score);
  const topScore = rankedTeams.length > 0 ? rankedTeams[0].score : 0;
  const winningTeams = rankedTeams.filter((t) => t.score === topScore);

  const timerPct = durationSec > 0 ? (timeLeft / durationSec) * 100 : 0;

  // Render Final End-of-Class Results & Teacher Thank-You Screen
  if (showResultsScreen) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
        <ConfettiCanvas />

        {/* End-of-Class Podium Banner */}
        <section className="rounded-3xl border-2 border-[#0B1F3A] bg-white p-6 sm:p-10 shadow-md text-center space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <Trophy className="h-8 w-8" />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-emerald-700">
              {periodInfo?.label} · {teacher.grade} / شعبة {teacher.section} · {subjectDisplayName}
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#0B1F3A]">
              النتائج النهائية لمسابقة الحصة
            </h1>
            <p className="text-sm text-slate-600">
              بإشراف <strong className="text-[#0B1F3A]">أستاذ {teacher.name}</strong> · مدرسة
              أحمد بن النظر للتعليم الأساسي
            </p>
          </div>

          {/* Ranked Groups */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 text-right pt-2">
            {rankedTeams.map((team, idx) => {
              const isWinner = team.score === topScore && topScore > 0;
              return (
                <div
                  key={team.id}
                  className={`rounded-2xl border p-5 space-y-2 ${
                    isWinner
                      ? 'border-amber-400 bg-amber-50/70 ring-2 ring-amber-300/60'
                      : 'border-slate-200 bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className={isWinner ? 'text-amber-800' : 'text-slate-500'}>
                      {idx === 0 ? 'المركز الأول' : `المركز ${idx + 1}`}
                    </span>
                    <span className="tabular-nums text-slate-500">
                      أجابت {team.questionsAnswered}/{MAX_ROUNDS} أسئلة
                    </span>
                  </div>
                  <div className="font-display text-lg font-extrabold text-[#0B1F3A]">
                    {team.name}
                  </div>
                  <div className="font-display text-3xl font-extrabold text-emerald-700 tabular-nums">
                    {team.score} <span className="text-sm font-bold text-slate-600">نقطة</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Heartfelt Teacher Appreciation Message & Certificate CTA */}
        <section className="rounded-3xl border border-amber-300 bg-[#0B1F3A] p-6 sm:p-8 text-white shadow-sm space-y-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-300">
                <Award className="h-4 w-4 shrink-0" />
                <span>رسالة شكر وتقدير من مركز مصادر التعلم بمدرسة أحمد بن النظر</span>
              </div>
              <h2 className="font-display text-2xl font-extrabold text-white">
                شكراً لك يا أستاذ {teacher.name} على هذه الحصة الممتعة والمثمرة!
              </h2>
              <p className="text-sm leading-relaxed text-slate-200">
                نُثمن عالياً تعبك وجهودك المخلصة في إشعال روح التنافس الشريف وتحفيز طلاب{' '}
                {teacher.grade} / شعبة {teacher.section} في مادة {subjectDisplayName}. عطاؤك اليوم
                صنع تجربة تعليمية لا تُنسى.
              </p>
            </div>

            <div className="flex flex-col gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowTeacherCert(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3.5 text-sm font-extrabold text-[#0B1F3A] hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap shadow-md"
              >
                <Award className="h-5 w-5 shrink-0" />
                <span>استلام شهادة الشكر للمعلم</span>
              </button>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-center gap-3 pb-4">
          <button
            type="button"
            onClick={() => setShowResultsScreen(false)}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-[#0B1F3A] hover:bg-slate-100 cursor-pointer"
          >
            العودة للوحة الحصة
          </button>
          <button
            type="button"
            onClick={handleRestartClassCompetition}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-3 text-sm font-bold text-white hover:bg-[#132B4D] cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            <span>بدء 3 جولات جديدة لنفس الصف</span>
          </button>
          <button
            type="button"
            onClick={onChangeTeacherSession}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>تسجيل حصة / صف آخر</span>
          </button>
        </div>

        {showTeacherCert && (
          <TeacherCertificateModal
            teacher={teacher}
            winningTeams={winningTeams}
            totalRounds={MAX_ROUNDS}
            onClose={() => setShowTeacherCert(false)}
          />
        )}
      </main>
    );
  }

  // Main Organized Smartboard Competition View
  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      {/* 1. Organized Class & Period Welcome Banner */}
      <section className="rounded-2xl border border-slate-200 bg-[#0B1F3A] p-6 text-white shadow-sm space-y-5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-white p-1.5">
              <img
                src="/assets/aistudio/image_f3c8f827_341f4b09.jpg"
                alt="شعار مدرسة أحمد بن النظر للتعليم الأساسي 5-10"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-amber-300">
                <span>مدرسة أحمد بن النظر للتعليم الأساسي (5-10)</span>
                <span aria-hidden="true">·</span>
                <span>أهلاً بك يا أستاذ {teacher.name}</span>
              </div>
              <h1 className="font-display text-xl sm:text-2xl lg:text-3xl font-extrabold text-white">
                مرحباً بكم طلاب {teacher.grade} / شعبة {teacher.section}
              </h1>
              <p className="text-xs sm:text-sm text-emerald-300 font-semibold">
                {periodInfo?.label} ({periodInfo?.momentTag}) — {periodInfo?.welcomeLine}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2">
              <label htmlFor="board-subject-select" className="text-xs font-semibold text-amber-300">
                المادة:
              </label>
              <select
                id="board-subject-select"
                value={teacher.subjectId}
                onChange={(e) => handleSubjectChange(e.target.value as SubjectId)}
                className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer"
              >
                {gradeSubjects.map((s) => (
                  <option key={s.id} value={s.id} className="text-[#0B1F3A]">
                    {getSubjectDisplayTitle(s, teacher.grade)}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleRestartClassCompetition}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>إعادة الجولات</span>
            </button>

            <button
              type="button"
              onClick={onChangeTeacherSession}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/20 px-3.5 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/30 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>تغيير الحصة / المعلم</span>
            </button>
          </div>
        </div>

        {/* Round Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-bold text-amber-300 tabular-nums">
              الجولة الحالية: {Math.min(currentRound, MAX_ROUNDS)} من {MAX_ROUNDS}
            </span>
            <span aria-hidden="true" className="text-white/30">|</span>
            <span className="text-slate-200 tabular-nums">
              التقدم الكلي للحصة: {totalAnsweredQuestions} من {totalExpectedQuestions} أسئلة (3 أسئلة لكل مجموعة)
            </span>
          </div>

          <span className="text-emerald-300 font-semibold">
            {allRoundsCompleted
              ? 'اكتملت جميع الجولات الثلاث — جاهز لإظهار النتائج!'
              : `المتبقي في هذه الجولة: ${eligibleTeams.length} ${
                  eligibleTeams.length === 1 ? 'مجموعة' : 'مجموعات'
                }`}
          </span>
        </div>
      </section>

      {/* 2. Groups Manager Bar (Add / Rename / Remove) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#0B1F3A]" />
            <h2 className="font-display text-lg font-extrabold text-[#0B1F3A]">
              مجموعات الصف ({teams.length} مجموعات · يمكنك تعديل الأسماء وإضافة مجموعات)
            </h2>
          </div>

          <button
            type="button"
            disabled={teams.length >= 6}
            onClick={handleAddTeam}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2 text-xs font-bold text-white hover:bg-[#132B4D] disabled:opacity-45 cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>إضافة مجموعة جديدة</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((team, idx) => (
            <div
              key={team.id}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5"
            >
              <span
                className="h-3.5 w-3.5 rounded-full shrink-0"
                style={{ backgroundColor: team.accent }}
                aria-hidden="true"
              />
              <input
                type="text"
                value={team.name}
                onChange={(e) => handleRenameTeam(team.id, e.target.value)}
                aria-label={`اسم المجموعة ${idx + 1}`}
                className="flex-1 min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-bold text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none"
              />
              {teams.length > 2 && (
                <button
                  type="button"
                  onClick={() => handleRemoveTeam(team.id)}
                  aria-label={`حذف ${team.name}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 3. Main Interactive Stage: Spinning Wheel + Question & Timer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Spinning Wheel Zone */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col items-center justify-between space-y-5">
          <div className="w-full flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Disc3 className="h-5 w-5 text-amber-600" />
              <h2 className="font-display text-lg font-extrabold text-[#0B1F3A]">
                عجلة اختيار المجموعة
              </h2>
            </div>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              الجولة {Math.min(currentRound, MAX_ROUNDS)}/{MAX_ROUNDS}
            </span>
          </div>

          {/* Interactive SVG Wheel */}
          <div className="relative flex items-center justify-center py-2">
            {/* Fixed Top Pointer Triangle */}
            <div
              className="absolute -top-1 z-20 flex flex-col items-center pointer-events-none"
              aria-hidden="true"
            >
              <div className="h-0 w-0 border-x-[14px] border-t-[24px] border-x-transparent border-t-amber-500 drop-shadow-sm" />
            </div>

            <div className="relative h-72 w-72 sm:h-80 sm:w-80 rounded-full border-4 border-[#0B1F3A] shadow-lg overflow-hidden bg-white">
              <svg
                viewBox="0 0 320 320"
                className="h-full w-full"
                style={{
                  transform: `rotate(${wheelAngle}deg)`,
                  transition: isSpinning
                    ? 'transform 2.8s cubic-bezier(0.12, 0.85, 0.15, 1)'
                    : 'none',
                }}
              >
                {teams.map((team, idx) => {
                  const n = teams.length;
                  const sliceDeg = 360 / n;
                  const startRad = ((idx * sliceDeg - 90) * Math.PI) / 180;
                  const endRad = (((idx + 1) * sliceDeg - 90) * Math.PI) / 180;
                  const midDeg = (idx + 0.5) * sliceDeg - 90;

                  const cx = 160;
                  const cy = 160;
                  const r = 158;
                  const x1 = cx + r * Math.cos(startRad);
                  const y1 = cy + r * Math.sin(startRad);
                  const x2 = cx + r * Math.cos(endRad);
                  const y2 = cy + r * Math.sin(endRad);
                  const largeArc = sliceDeg > 180 ? 1 : 0;

                  const pathData = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
                  const isDoneInRound = completedTurnsInRound.includes(team.id);

                  return (
                    <g key={team.id}>
                      <path
                        d={pathData}
                        fill={team.accent}
                        fillOpacity={isDoneInRound && !allRoundsCompleted ? 0.55 : 0.96}
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                      />
                      <text
                        x={cx + 96 * Math.cos((midDeg * Math.PI) / 180)}
                        y={cy + 96 * Math.sin((midDeg * Math.PI) / 180)}
                        fill="#FFFFFF"
                        fontSize={n >= 5 ? '11' : '13'}
                        fontWeight="bold"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${midDeg + 90}, ${
                          cx + 96 * Math.cos((midDeg * Math.PI) / 180)
                        }, ${cy + 96 * Math.sin((midDeg * Math.PI) / 180)})`}
                      >
                        {team.name.length > 14 ? `${team.name.slice(0, 12)}..` : team.name}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Center Hub Button */}
              <button
                type="button"
                disabled={isSpinning || allRoundsCompleted}
                onClick={handleSpinWheel}
                className="absolute inset-0 m-auto flex h-18 w-18 items-center justify-center rounded-full border-4 border-amber-400 bg-white font-display text-xs font-extrabold text-[#0B1F3A] shadow-md hover:bg-amber-50 disabled:opacity-50 cursor-pointer transition-transform active:scale-95"
              >
                {isSpinning ? 'يدور...' : 'أدر'}
              </button>
            </div>
          </div>

          <div className="w-full space-y-3 text-center">
            <button
              type="button"
              disabled={isSpinning || allRoundsCompleted}
              onClick={handleSpinWheel}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-3.5 text-sm font-extrabold text-white hover:bg-amber-700 disabled:bg-slate-200 disabled:text-slate-500 transition-colors cursor-pointer"
            >
              <Disc3 className={`h-5 w-5 ${isSpinning ? 'animate-spin' : ''}`} />
              <span>
                {allRoundsCompleted
                  ? 'اكتملت الجولات الثلاث!'
                  : isSpinning
                  ? 'جارٍ اختيار المجموعة...'
                  : 'تدوير العجلة وطرح سؤال جديد'}
              </span>
            </button>

            <p className="text-[11px] text-slate-500">
              تختار العجلة تلقائياً من المجموعات المتبقية في الجولة الحالية لضمان 3 أسئلة لكل مجموعة.
            </p>
          </div>
        </section>

        {/* Active Question + Countdown Timer + Scoring Zone */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between space-y-5">
          {/* Timer Header Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-[#0B1F3A]" />
              <span
                className={`font-mono text-3xl font-extrabold tabular-nums ${
                  timeLeft === 0
                    ? 'text-red-600'
                    : timeLeft <= 5
                    ? 'text-amber-600'
                    : 'text-[#0B1F3A]'
                }`}
              >
                {String(timeLeft).padStart(2, '0')}ث
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    if (timeLeft === 0) setTimeLeft(durationSec);
                    setIsTimerRunning((p) => !p);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer"
                >
                  {isTimerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isTimerRunning ? 'إيقاف' : 'بدء المؤقت'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsTimerRunning(false);
                    setTimeLeft(durationSec);
                  }}
                  aria-label="إعادة ضبط المؤقت"
                  className="rounded-lg border border-slate-300 bg-white p-1.5 text-[#0B1F3A] hover:bg-slate-100 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {TIMER_PRESETS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    setIsTimerRunning(false);
                    setDurationSec(sec);
                    setTimeLeft(sec);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold tabular-nums cursor-pointer ${
                    durationSec === sec
                      ? 'bg-[#0B1F3A] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {sec}ث
                </button>
              ))}
            </div>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                timeLeft <= 5 ? 'bg-red-600' : 'bg-amber-500'
              }`}
              style={{ width: `${timerPct}%` }}
            />
          </div>

          {/* Active Selected Team Banner */}
          {selectedTeam ? (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="h-4 w-4 rounded-full shrink-0"
                  style={{ backgroundColor: selectedTeam.accent }}
                />
                <span className="font-display text-base font-extrabold text-[#0B1F3A]">
                  الدور الآن على: {selectedTeam.name}
                </span>
              </div>
              <span className="text-xs font-bold text-amber-800 tabular-nums">
                السؤال {selectedTeam.questionsAnswered + 1} من {MAX_ROUNDS}
              </span>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600">
              {allRoundsCompleted
                ? 'أحسنت! أتمت جميع المجموعات أسئلتها الثلاثة. اضغط على "إظهار النتائج النهائية" بالأسفل.'
                : 'اضغط على زر "تدوير العجلة وطرح سؤال جديد" لاختيار المجموعة المجيبة وبدء السؤال.'}
            </div>
          )}

          {/* Question Display */}
          {boardQuestion ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500">
                <span>
                  {subjectDisplayName} · المحور: {boardQuestion.topic}
                </span>
                <button
                  type="button"
                  onClick={() => drawQuestion()}
                  className="inline-flex items-center gap-1 text-[#0B1F3A] hover:text-amber-700 font-bold cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                  <span>سحب سؤال بديل</span>
                </button>
              </div>

              <p
                dir={teacher.subjectId === 'english' ? 'ltr' : 'rtl'}
                className={`font-display text-lg sm:text-xl font-bold leading-relaxed text-[#0B1F3A] ${
                  teacher.subjectId === 'english' ? 'text-left' : 'text-right'
                }`}
              >
                {boardQuestion.question}
              </p>

              {revealOptions && (
                <div
                  className="grid grid-cols-1 gap-2 sm:grid-cols-2"
                  dir={teacher.subjectId === 'english' ? 'ltr' : 'rtl'}
                >
                  {boardQuestion.options.map((opt, idx) => {
                    const isAns = idx === boardQuestion.correctIndex;
                    return (
                      <div
                        key={idx}
                        className={`rounded-xl border p-3 text-sm font-semibold ${
                          revealAnswer && isAns
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                            : 'border-slate-200 bg-slate-50 text-slate-800'
                        }`}
                      >
                        <span className="font-bold text-amber-700 ml-2 mr-1">{LETTERS[idx]}.</span>
                        <span>{opt}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {revealAnswer && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-950 space-y-1">
                  <div className="font-bold inline-flex items-center gap-1.5 text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>الإجابة الصحيحة والشرح:</span>
                  </div>
                  <p>{boardQuestion.explanation}</p>
                </div>
              )}

              {/* Teacher Answer Reveal & Point Awarding Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRevealAnswer((p) => !p)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-[#0B1F3A] hover:bg-slate-100 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{revealAnswer ? 'إخفاء الإجابة' : 'كشف الإجابة'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRevealOptions((p) => !p)}
                    className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-[#0B1F3A] hover:bg-slate-100 cursor-pointer"
                  >
                    {revealOptions ? 'إخفاء الخيارات' : 'إظهار الخيارات'}
                  </button>
                </div>

                {selectedTeam && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRecordTurn(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-800 cursor-pointer shadow-xs"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>إجابة صحيحة (+1 نقطة لـ {selectedTeam.name})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRecordTurn(false)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-red-700 cursor-pointer shadow-xs"
                    >
                      <XCircle className="h-4 w-4" />
                      <span>إجابة خاطئة (0)</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-600">
                أدر عجلة اختيار المجموعة على اليمين ليظهر السؤال هنا تلقائياً للمجموعة المختارة.
              </p>
              <button
                type="button"
                onClick={() => drawQuestion()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0B1F3A] hover:bg-slate-100 cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-amber-600" />
                <span>أو اسحب سؤالاً تمهيدياً للعرض</span>
              </button>
            </div>
          )}
        </section>
      </div>

      {/* 4. Team Scoreboard & 3-Question Progress Cards */}
      <section aria-label="لوحة نقاط المجموعات" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-extrabold text-[#0B1F3A]">
            ترتيب المجموعات والنقاط (من 3 جولات)
          </h2>
          <span className="text-xs text-slate-500">لكل مجموعة 3 أسئلة رسمية خلال الحصة</span>
        </div>

        <div
          className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
            teams.length >= 4 ? 'lg:grid-cols-4' : teams.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
          }`}
        >
          {teams.map((team) => {
            const isSelected = selectedTeamId === team.id;
            const isLeading = topScore > 0 && team.score === topScore;
            return (
              <div
                key={team.id}
                className={`rounded-2xl border bg-white p-5 shadow-xs flex flex-col justify-between space-y-4 transition-all ${
                  isSelected
                    ? 'border-amber-500 ring-2 ring-amber-400/70'
                    : isLeading
                    ? 'border-emerald-500'
                    : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-3.5 w-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: team.accent }}
                    />
                    <h3 className="font-display text-base font-extrabold text-[#0B1F3A] truncate">
                      {team.name}
                    </h3>
                  </div>

                  {isSelected ? (
                    <span className="text-[11px] font-extrabold text-amber-700 shrink-0">
                      تجيب الآن
                    </span>
                  ) : isLeading ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 shrink-0">
                      <Trophy className="h-3.5 w-3.5 text-amber-500" />
                      <span>متقدمة</span>
                    </span>
                  ) : null}
                </div>

                <div className="text-center py-1">
                  <div className="font-display text-5xl font-extrabold text-[#0B1F3A] tabular-nums">
                    {team.score}
                  </div>
                  <div className="text-xs font-semibold text-slate-500 mt-1">نقطة</div>
                </div>

                {/* 3 Questions Round Indicators */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                    <span>الأسئلة المجابة</span>
                    <span className="tabular-nums">
                      {team.questionsAnswered} / {MAX_ROUNDS}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[1, 2, 3].map((qNum) => {
                      const done = team.questionsAnswered >= qNum;
                      return (
                        <div
                          key={qNum}
                          className={`rounded-lg py-1 text-center text-[11px] font-bold tabular-nums ${
                            done
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-100 text-slate-400 border border-slate-200'
                          }`}
                        >
                          {done ? `س${qNum} ✓` : `س${qNum}`}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Manual Quick Score Controls */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleAdjustTeamScore(team.id, 1)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-100 py-2 text-xs font-bold text-[#0B1F3A] hover:bg-emerald-700 hover:text-white transition-colors cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>نقطة</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAdjustTeamScore(team.id, -1)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-100 py-2 text-xs font-bold text-slate-600 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                    <span>نقطة</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Bottom Prominent Show Final Results & Teacher Certificate Button */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-extrabold text-[#0B1F3A]">
            ختام الحصة وإعلان النتائج النهائية
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            {allRoundsCompleted
              ? 'أكملت جميع المجموعات الجولات الثلاث بنجاح! اضغط لعرض الترتيب النهائي واستلام شهادة الشكر للمعلم.'
              : `متبقي ${remainingQuestions} ${
                  remainingQuestions === 1 ? 'سؤال' : 'أسئلة'
                } لإتمام الجولات الثلاث (3 أسئلة لكل مجموعة)؛ يمكنك عرض النتائج عند الانتهاء أو في أي وقت.`}
          </p>
        </div>

        <button
          type="button"
          onClick={handleShowResults}
          className={`inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap shadow-sm ${
            allRoundsCompleted
              ? 'bg-emerald-700 text-white hover:bg-emerald-800'
              : 'bg-[#0B1F3A] text-white hover:bg-[#132B4D]'
          }`}
        >
          <Trophy className="h-5 w-5 text-amber-300 shrink-0" />
          <span>إظهار النتائج النهائية وشهادة المعلم</span>
        </button>
      </section>
    </main>
  );
}
