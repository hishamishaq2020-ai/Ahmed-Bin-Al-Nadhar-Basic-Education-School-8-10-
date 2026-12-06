import { useEffect, useRef, useState } from 'react';
import { SUBJECT_MAP } from './data/subjects';
import type {
  BadgeId,
  ClassroomSessionState,
  QuizAttempt,
  StudentAccountState,
  StudentProfile,
  SubjectInfo,
  TeacherProfile,
} from './types';
import {
  buildStudentNotifications,
  getAskedStemsForAccount,
  loadActiveAccount,
  loadActiveTeacherProfile,
  loginOrRestoreAccount,
  loginOrRestoreClassroomSession,
  logoutActiveAccount,
  recordDailyChallengeWinForAccount,
  recordDailyCurriculumBonusWinForAccount,
  recordDailyTreasureClaimForAccount,
  recordQuizCompletionForAccount,
} from './utils/storage';
import { TopBar } from './components/TopBar';
import { LoginScreen } from './components/LoginScreen';
import { HomeDashboard } from './components/HomeDashboard';
import { QuizEngine } from './components/QuizEngine';
import { ResultScreen } from './components/ResultScreen';
import { ReviewAnswersScreen } from './components/ReviewAnswersScreen';
import { TeacherLoginScreen } from './components/TeacherLoginScreen';
import { ClassroomCompetition } from './components/ClassroomCompetition';
import { ThankYouCertificateModal } from './components/ThankYouCertificateModal';
import { NotificationsModal } from './components/NotificationsModal';
import { BadgesAndAwardsModal } from './components/BadgesAndAwardsModal';
import { BadgeUnlockModal } from './components/BadgeUnlockModal';

type AppView = 'login' | 'home' | 'quiz' | 'result' | 'review' | 'teacher-login' | 'classroom';

export default function App() {
  const initialSessionRef = useRef(loadActiveAccount());

  const [account, setAccount] = useState<StudentAccountState | null>(
    () => initialSessionRef.current?.account ?? null
  );
  const [view, setView] = useState<AppView>(() =>
    initialSessionRef.current?.account ? 'home' : 'login'
  );
  const [returnViewFromTeacher, setReturnViewFromTeacher] = useState<'login' | 'home'>(() =>
    initialSessionRef.current?.account ? 'home' : 'login'
  );

  const [teacherProfile, setTeacherProfile] = useState<TeacherProfile | null>(() =>
    loadActiveTeacherProfile()
  );
  const [classroomSession, setClassroomSession] = useState<ClassroomSessionState | null>(null);

  const [dailyBonusAmount, setDailyBonusAmount] = useState<number>(
    () => initialSessionRef.current?.dailyBonusAwarded ?? 0
  );
  const [pointsToast, setPointsToast] = useState<string | null>(null);
  const [showThankYouCert, setShowThankYouCert] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showBadgesVault, setShowBadgesVault] = useState(false);

  const [badgePopupQueue, setBadgePopupQueue] = useState<BadgeId[]>(
    () => initialSessionRef.current?.newlyUnlockedBadges ?? []
  );
  const [inspectedBadgeId, setInspectedBadgeId] = useState<BadgeId | null>(null);

  const [activeSubject, setActiveSubject] = useState<SubjectInfo | null>(null);
  const [quizRunKey, setQuizRunKey] = useState(1);
  const [latestAttempt, setLatestAttempt] = useState<QuizAttempt | null>(null);
  const [pendingMulhimPrompt, setPendingMulhimPrompt] = useState<string | null>(null);

  useEffect(() => {
    if (!pointsToast) return;
    const timer = window.setTimeout(() => setPointsToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [pointsToast]);

  const enqueueNewBadges = (badges: BadgeId[]) => {
    if (!badges || badges.length === 0) return;
    setBadgePopupQueue((prev) => {
      const next = [...prev];
      for (const id of badges) {
        if (!next.includes(id)) next.push(id);
      }
      return next;
    });
  };

  const handleLogin = (profile: StudentProfile) => {
    const result = loginOrRestoreAccount(profile);
    setAccount(result.account);
    setDailyBonusAmount(result.dailyBonusAwarded);
    enqueueNewBadges(result.newlyUnlockedBadges);

    if (result.isReturning) {
      if ((result.account.daysAbsentSinceLastLogin ?? 0) >= 1) {
        setPointsToast(
          `أهلاً بعودتك يا ${result.account.profile.name}! افتقدناك (${result.account.daysAbsentSinceLastLogin} أيام) — رصيدك محفوظ: ${result.account.points} نقطة.`
        );
      } else {
        setPointsToast(
          `أهلاً بعودتك يا ${result.account.profile.name}! تم استرجاع حسابك برصيد ${result.account.points} نقطة.`
        );
      }
    } else {
      setPointsToast(
        `تم إنشاء حسابك الدائم بنجاح! وحصلت على +${result.dailyBonusAwarded} نقطة ترحيبية.`
      );
    }

    setView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    logoutActiveAccount();
    setAccount(null);
    setActiveSubject(null);
    setLatestAttempt(null);
    setDailyBonusAmount(0);
    setPointsToast(null);
    setShowThankYouCert(false);
    setShowNotifications(false);
    setShowBadgesVault(false);
    setBadgePopupQueue([]);
    setInspectedBadgeId(null);
    setView('login');
  };

  const handleOpenTeacherPortal = () => {
    setReturnViewFromTeacher(account ? 'home' : 'login');
    setView('teacher-login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTeacherLogin = (teacher: TeacherProfile) => {
    const { session } = loginOrRestoreClassroomSession(teacher);
    setTeacherProfile(session.teacher);
    setClassroomSession(session);
    setView('classroom');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartQuiz = (subject: SubjectInfo) => {
    setActiveSubject(subject);
    setQuizRunKey((prev) => prev + 1);
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuizComplete = (attempt: QuizAttempt, askedStems: string[]) => {
    if (!account) return;
    const { updatedAccount, pointsEarned, newlyUnlockedBadges } =
      recordQuizCompletionForAccount(account, attempt, askedStems);
    const enrichedAttempt: QuizAttempt = { ...attempt, pointsEarned };
    setAccount(updatedAccount);
    setLatestAttempt(enrichedAttempt);
    enqueueNewBadges(newlyUnlockedBadges);
    setView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetryQuiz = () => {
    if (activeSubject) {
      setQuizRunKey((prev) => prev + 1);
      setView('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (latestAttempt) {
      const sub = SUBJECT_MAP[latestAttempt.subjectId];
      if (sub) {
        setActiveSubject(sub);
        setQuizRunKey((prev) => prev + 1);
        setView('quiz');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleSolveRiddle = (dateKey: string) => {
    if (!account) return;
    const { updatedAccount, pointsAwarded, newlyUnlockedBadges } =
      recordDailyChallengeWinForAccount(account, dateKey);
    setAccount(updatedAccount);
    enqueueNewBadges(newlyUnlockedBadges);
    if (pointsAwarded > 0) {
      setPointsToast(`أحسنت! تمت إضافة +${pointsAwarded} نقطة فورية لحل لغز اليوم في ملجأ النقاط.`);
    }
  };

  const handleSolveCurriculumBonus = (dateKey: string) => {
    if (!account) return;
    const { updatedAccount, pointsAwarded, newlyUnlockedBadges } =
      recordDailyCurriculumBonusWinForAccount(account, dateKey);
    setAccount(updatedAccount);
    enqueueNewBadges(newlyUnlockedBadges);
    if (pointsAwarded > 0) {
      setPointsToast(`رائع! تمت إضافة +${pointsAwarded} نقطة لإجابتك عن سؤال المنهج اليومي.`);
    }
  };

  const handleClaimTreasure = (dateKey: string) => {
    if (!account) return;
    const { updatedAccount, pointsAwarded, newlyUnlockedBadges } =
      recordDailyTreasureClaimForAccount(account, dateKey);
    setAccount(updatedAccount);
    enqueueNewBadges(newlyUnlockedBadges);
    if (pointsAwarded > 0) {
      setPointsToast(`تم استلام مكافأة الـ 24 ساعة السريعة (+${pointsAwarded} نقطة)!`);
    }
  };

  const handleRequestMulhimPrompt = (promptText: string) => {
    setPendingMulhimPrompt(promptText);
    setView('home');
    window.setTimeout(() => {
      const el = document.getElementById('mulhim-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 120);
  };

  const handleAskMulhimFromAttempt = (attempt: QuizAttempt) => {
    if (attempt.wrongAnswers.length === 0) {
      handleRequestMulhimPrompt(
        `حققت في اختبار ${attempt.subjectName} (${attempt.grade}) الدرجة ${attempt.score} من ${attempt.total}! قدّم لي تحليلاً مشجعاً وتحدياً معرفياً إضافياً.`
      );
      return;
    }

    const mistakesList = attempt.wrongAnswers
      .slice(0, 6)
      .map(
        (w, i) =>
          `${i + 1}) السؤال: ${w.question}\n   - إجابتي كانت: ${
            w.selectedIndex !== null ? w.options[w.selectedIndex] : 'لم أجب'
          }\n   - الإجابة الصحيحة: ${w.options[w.correctIndex]} (المحور: ${w.topic})`
      )
      .join('\n\n');

    handleRequestMulhimPrompt(
      `يا مُلهم، أنهيت للتو اختبار ${attempt.subjectName} (${attempt.grade}) وحصلت على ${attempt.score} من ${attempt.total}.\nأريدك أن تحلل أخطائي التالية وتشرح لي طريقة إيجاد الحل الصحيح خطوة بخطوة لكل سؤال منها:\n\n${mistakesList}`
    );
  };

  const handleNavigateSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleExitSubView = () => {
    if (view === 'teacher-login') {
      setView(account ? returnViewFromTeacher : 'login');
    } else if (view === 'classroom') {
      setView('teacher-login');
    } else {
      setView(account ? 'home' : 'login');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const notificationsCount = account ? buildStudentNotifications(account).length : 0;
  const activeModalBadgeId =
    inspectedBadgeId ?? (badgePopupQueue.length > 0 ? badgePopupQueue[0] : null);
  const isModalNewUnlock = inspectedBadgeId === null && badgePopupQueue.length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        mode={view}
        notificationsCount={notificationsCount}
        onOpenNotifications={() => setShowNotifications(true)}
        onOpenBadgesVault={() => setShowBadgesVault(true)}
        onLogout={handleLogout}
        onExitView={handleExitSubView}
        onOpenClassroom={handleOpenTeacherPortal}
        onNavigateSection={handleNavigateSection}
      />

      <div className="flex-1">
        {view === 'login' && (
          <LoginScreen
            initialProfile={account?.profile ?? null}
            onLogin={handleLogin}
            onOpenClassroom={handleOpenTeacherPortal}
          />
        )}

        {view === 'home' && account && (
          <HomeDashboard
            account={account}
            dailyBonusAmount={dailyBonusAmount}
            onDismissDailyBonus={() => setDailyBonusAmount(0)}
            pointsToast={pointsToast}
            onStartQuiz={handleStartQuiz}
            onSolveRiddle={handleSolveRiddle}
            onSolveCurriculumBonus={handleSolveCurriculumBonus}
            onClaimTreasure={handleClaimTreasure}
            onOpenThankYouCert={() => setShowThankYouCert(true)}
            onOpenNotifications={() => setShowNotifications(true)}
            onOpenBadgesVault={() => setShowBadgesVault(true)}
            onInspectBadge={(badgeId) => setInspectedBadgeId(badgeId)}
            pendingMulhimPrompt={pendingMulhimPrompt}
            onConsumePendingMulhimPrompt={() => setPendingMulhimPrompt(null)}
          />
        )}

        {view === 'quiz' && account && activeSubject && (
          <QuizEngine
            student={account.profile}
            subject={activeSubject}
            previousStems={getAskedStemsForAccount(account, activeSubject.id)}
            runKey={quizRunKey}
            onComplete={handleQuizComplete}
            onCancel={() => setView('home')}
          />
        )}

        {view === 'result' && account && latestAttempt && (
          <ResultScreen
            student={account.profile}
            totalPoints={account.points}
            attempt={latestAttempt}
            onReviewAnswers={() => {
              setView('review');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onRetryQuiz={handleRetryQuiz}
            onAskMulhim={handleAskMulhimFromAttempt}
            onOpenThankYouCert={() => setShowThankYouCert(true)}
            onBackHome={() => {
              setView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {view === 'review' && account && latestAttempt && (
          <ReviewAnswersScreen
            student={account.profile}
            attempt={latestAttempt}
            onBackToResult={() => {
              setView('result');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onRetryQuiz={handleRetryQuiz}
            onAskMulhim={handleAskMulhimFromAttempt}
          />
        )}

        {view === 'teacher-login' && (
          <TeacherLoginScreen
            initialTeacher={teacherProfile}
            onTeacherLogin={handleTeacherLogin}
            onBack={() => {
              setView(account ? returnViewFromTeacher : 'login');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {view === 'classroom' && classroomSession && (
          <ClassroomCompetition
            initialSession={classroomSession}
            onChangeTeacherSession={() => {
              setView('teacher-login');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </div>

      {showNotifications && account && (
        <NotificationsModal
          account={account}
          onStartSubject={handleStartQuiz}
          onJumpToSection={(sectionId) => {
            setView('home');
            window.setTimeout(() => handleNavigateSection(sectionId), 80);
          }}
          onClose={() => setShowNotifications(false)}
        />
      )}

      {showBadgesVault && account && (
        <BadgesAndAwardsModal
          account={account}
          onInspectBadge={(badgeId) => setInspectedBadgeId(badgeId)}
          onOpenThankYouCert={() => setShowThankYouCert(true)}
          onClose={() => setShowBadgesVault(false)}
        />
      )}

      {activeModalBadgeId && account && (
        <BadgeUnlockModal
          badgeId={activeModalBadgeId}
          student={account.profile}
          earnedAt={account.unlockedBadges[activeModalBadgeId] ?? Date.now()}
          isNewUnlock={isModalNewUnlock}
          onClose={() => {
            if (inspectedBadgeId !== null) {
              setInspectedBadgeId(null);
            } else {
              setBadgePopupQueue((prev) => prev.slice(1));
            }
          }}
        />
      )}

      {showThankYouCert && account && (
        <ThankYouCertificateModal
          account={account}
          onClose={() => setShowThankYouCert(false)}
        />
      )}

      <footer className="no-print border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>منصة التحدي الذكية · مركز مصادر التعلم بمدرسة أحمد بن النظر</span>
          <span>سلطنة عُمان · الصفوف (5 – 10)</span>
        </div>
      </footer>
    </div>
  );
}
