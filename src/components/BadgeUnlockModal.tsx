import { useState } from 'react';
import { Award, Download, Flame, Loader2, Sparkles, Star, Trophy, X, Zap } from 'lucide-react';
import type { BadgeId, StudentProfile } from '../types';
import { BADGE_DEFINITIONS } from '../utils/storage';
import { ConfettiCanvas } from './ConfettiCanvas';

interface BadgeUnlockModalProps {
  badgeId: BadgeId;
  student: StudentProfile;
  earnedAt: number;
  isNewUnlock?: boolean;
  onClose: () => void;
}

const BADGE_ICON_MAP: Record<BadgeId, typeof Award> = {
  first_login: Star,
  streak_2: Flame,
  daily_solver: Zap,
  level_intermediate: Sparkles,
  level_pro: Award,
  perfect_score: Trophy,
};

export function BadgeUnlockModal({
  badgeId,
  student,
  earnedAt,
  isNewUnlock = true,
  onClose,
}: BadgeUnlockModalProps) {
  const [downloading, setDownloading] = useState(false);
  const badge = BADGE_DEFINITIONS.find((b) => b.id === badgeId) ?? BADGE_DEFINITIONS[0];
  const Icon = BADGE_ICON_MAP[badge.id];
  const dateStr = new Date(earnedAt).toLocaleDateString('ar-OM');

  const handleSaveBadgePng = async () => {
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 850;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const grad = ctx.createLinearGradient(0, 0, 1200, 850);
      grad.addColorStop(0, '#0B1F3A');
      grad.addColorStop(1, '#132B4D');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#C69214';
      ctx.lineWidth = 10;
      ctx.strokeRect(32, 32, canvas.width - 64, canvas.height - 64);

      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(52, 52, canvas.width - 104, canvas.height - 104);

      // Emblem circle at top
      ctx.beginPath();
      ctx.arc(canvas.width / 2, 210, 74, 0, Math.PI * 2);
      ctx.fillStyle = '#C69214';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(canvas.width / 2, 210, 62, 0, Math.PI * 2);
      ctx.fillStyle = '#0B1F3A';
      ctx.fill();

      // School logo inside top-right corner badge
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(canvas.width - 210, 78, 128, 92);
          ctx.drawImage(img, canvas.width - 204, 84, 116, 80);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = '/assets/aistudio/image_f3c8f827_341f4b09.jpg';
      });

      ctx.direction = 'rtl';
      ctx.textAlign = 'center';

      ctx.fillStyle = '#FCD34D';
      ctx.font = 'bold 40px "Cairo", sans-serif';
      ctx.fillText('★', canvas.width / 2, 226);

      ctx.fillStyle = '#FDE68A';
      ctx.font = 'bold 24px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText('منصة التحدي الذكية · مدرسة أحمد بن النظر للتعليم الأساسي (5-10)', canvas.width / 2, 330);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 48px "Cairo", sans-serif';
      ctx.fillText(badge.title, canvas.width / 2, 410);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '500 24px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(badge.description, canvas.width / 2, 465);

      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(canvas.width / 2 - 360, 515, 720, 155);
      ctx.strokeStyle = '#C69214';
      ctx.lineWidth = 2;
      ctx.strokeRect(canvas.width / 2 - 360, 515, 720, 155);

      ctx.fillStyle = '#FCD34D';
      ctx.font = 'bold 22px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText('مُمنَح بفخر واعتزاز إلى الطالب:', canvas.width / 2, 560);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 42px "Cairo", sans-serif';
      ctx.fillText(student.name, canvas.width / 2, 616);

      ctx.fillStyle = '#E2E8F0';
      ctx.font = '600 22px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(`${student.grade} · الشعبة ${student.section} · بتاريخ ${dateStr}`, canvas.width / 2, 654);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 20px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText('مدرسة أحمد بن النظر للتعليم الأساسي (5-10) · سلطنة عُمان', canvas.width / 2, 765);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${badge.title.replace(/\s+/g, '_')}_${student.name.replace(/\s+/g, '_')}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="badge-unlock-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 overflow-y-auto"
    >
      {isNewUnlock && <ConfettiCanvas />}

      <div className="relative w-full max-w-lg my-auto rounded-3xl border-4 border-amber-400 bg-[#0B1F3A] p-6 sm:p-8 text-center text-white shadow-2xl space-y-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق نافذة الوسام"
          className="absolute top-4 left-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Top Emblem + School Logo */}
        <div className="flex flex-col items-center gap-3 pt-2">
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full border-4 border-amber-400 bg-gradient-to-b from-amber-500/30 to-amber-600/10 text-amber-300 shadow-lg">
            <Icon className="h-11 w-11" />
          </div>

          <div className="text-xs font-bold text-amber-300">
            {isNewUnlock ? 'إنجاز جديد! حصلت للتو على وسام' : 'بطاقة وسام محفوظة'}
          </div>
        </div>

        <div className="space-y-2">
          <h2 id="badge-unlock-title" className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            {badge.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{badge.description}</p>
        </div>

        {/* Personalized Student Name Plaque (Ready to Screenshot or Save) */}
        <div className="rounded-2xl border border-amber-400/60 bg-white/10 p-5 space-y-2">
          <div className="mx-auto h-12 w-16 overflow-hidden rounded-lg bg-white p-1">
            <img
              src="/assets/aistudio/image_f3c8f827_341f4b09.jpg"
              alt="شعار مدرسة أحمد بن النظر للتعليم الأساسي"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="text-xs font-semibold text-amber-300">مُمنَح للطالب المتميز:</div>
          <div className="font-display text-2xl font-extrabold text-white">{student.name}</div>
          <div className="text-xs text-slate-200">
            {student.grade} · شعبة {student.section} · {dateStr}
          </div>
          <div className="text-[11px] text-emerald-300 font-semibold pt-1">
            مدرسة أحمد بن النظر للتعليم الأساسي (5-10)
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            disabled={downloading}
            onClick={() => void handleSaveBadgePng()}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-xs sm:text-sm font-extrabold text-[#0B1F3A] hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            {downloading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span>حفظ وتصوير بطاقة الوسام (PNG)</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-xs sm:text-sm font-bold text-white hover:bg-white/20 cursor-pointer"
          >
            الاحتفاظ بالوسام والمتابعة
          </button>
        </div>
      </div>
    </div>
  );
}
