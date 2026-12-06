import { Award, Flame, Lock, Sparkles, Star, Trophy, X, Zap } from 'lucide-react';
import type { BadgeId, StudentAccountState } from '../types';
import { BADGE_DEFINITIONS, getAwardTitle, getStudentLevel } from '../utils/storage';

interface BadgesAndAwardsModalProps {
  account: StudentAccountState;
  onInspectBadge: (badgeId: BadgeId) => void;
  onOpenThankYouCert: () => void;
  onClose: () => void;
}

const BADGE_ICONS: Record<BadgeId, typeof Award> = {
  first_login: Star,
  streak_2: Flame,
  daily_solver: Zap,
  level_intermediate: Sparkles,
  level_pro: Award,
  perfect_score: Trophy,
};

export function BadgesAndAwardsModal({
  account,
  onInspectBadge,
  onOpenThankYouCert,
  onClose,
}: BadgesAndAwardsModalProps) {
  const { unlockedBadges, milestoneCertificates, attempts, points } = account;
  const level = getStudentLevel(points);
  const grandPrizeAttempts = attempts.filter((a) => a.score >= 25 && a.awardTier !== null);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vault-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-4xl rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-[#0B1F3A] px-6 py-4 text-white">
          <div className="space-y-0.5">
            <div className="text-xs font-semibold text-amber-300">
              {account.profile.name} · {account.profile.grade} / شعبة {account.profile.section} · المستوى: {level.title}
            </div>
            <h2 id="vault-modal-title" className="font-display text-xl font-extrabold">
              خزانة الأوسمة والشهادات والجوائز المكتسبة
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق خزانة الأوسمة والشهادات"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-8">
          {/* 1. Earned Badges (Clickable to Open & Screenshot/Download) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-extrabold text-[#0B1F3A]">
                الأوسمة الشخصية ({Object.keys(unlockedBadges).length} / {BADGE_DEFINITIONS.length})
              </h3>
              <span className="text-xs text-slate-500">اضغط على أي وسام مفتوح لعرضه وتصويره باسمك</span>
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
                    className={`flex items-start gap-3 rounded-2xl border p-4 text-right transition-all ${
                      isUnlocked
                        ? 'border-amber-300 bg-amber-50/60 hover:border-[#0B1F3A] hover:shadow-sm cursor-pointer'
                        : 'border-slate-200 bg-slate-50/70 opacity-65 cursor-not-allowed'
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
                      <div className="font-display text-sm font-bold text-[#0B1F3A]">{badge.title}</div>
                      <p className="text-xs text-slate-600 leading-relaxed">{badge.description}</p>
                      <div className="text-[11px] font-bold">
                        {isUnlocked ? (
                          <span className="text-emerald-700">مفتوح — اضغط للمعاينة والتصوير</span>
                        ) : (
                          <span className="text-slate-400">مغلق — واصل التقدم لفتحه</span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Thank-You Milestone Certificates (Every 1000 Points) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-extrabold text-[#0B1F3A]">
                شهادات الشكر والتقدير ({milestoneCertificates.length})
              </h3>
              <span className="text-xs text-slate-500">تُمنح شهادة عند كل 1000 نقطة (مبتدئ ← متوسط ← محترف)</span>
            </div>

            {milestoneCertificates.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-xs sm:text-sm text-slate-600">
                اجمع أول 1000 نقطة لتفتح أول شهادة شكر وتقدير فورية وتنتقل إلى المستوى المتوسط!
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {milestoneCertificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4"
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-emerald-800">{cert.tierTitle}</div>
                      <div className="font-display text-sm font-extrabold text-[#0B1F3A] tabular-nums">
                        إنجاز {cert.pointsAtIssue} نقطة · {cert.code}
                      </div>
                      <div className="text-[11px] text-slate-600">
                        بتاريخ {new Date(cert.issuedAt).toLocaleDateString('ar-OM')}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={onOpenThankYouCert}
                      className="rounded-xl bg-[#0B1F3A] px-4 py-2 text-xs font-bold text-white hover:bg-[#132B4D] cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      عرض / تحميل
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 3. Subject Grand Prizes (25/25) */}
          <section className="space-y-3">
            <h3 className="font-display text-lg font-extrabold text-[#0B1F3A]">
              جوائز التميز في المواد (25 من 25) ({grandPrizeAttempts.length})
            </h3>

            {grandPrizeAttempts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-xs sm:text-sm text-slate-600">
                لم تحصل على جائزة 25/25 في مادة بعد؛ حقق العلامة الكاملة في أي مادة وسيُحفظ كود استلام جائزتك من مركز مصادر التعلم هنا.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {grandPrizeAttempts.map((att) => (
                  <div
                    key={att.id}
                    className="rounded-2xl border border-amber-300 bg-amber-50/70 p-4 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-extrabold text-[#0B1F3A]">
                        {att.subjectName} ({att.grade})
                      </span>
                      <span className="font-mono text-xs font-bold text-emerald-700">
                        {att.verificationCode}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-amber-900">
                      {getAwardTitle(att.awardTier)} · {att.score}/{att.total}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {new Date(att.timestamp).toLocaleDateString('ar-OM')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
