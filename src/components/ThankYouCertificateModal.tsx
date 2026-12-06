import { useState } from 'react';
import { Award, Download, Printer, X, Loader2 } from 'lucide-react';
import type { StudentAccountState } from '../types';
import { getStudentLevel } from '../utils/storage';
import { ConfettiCanvas } from './ConfettiCanvas';

interface ThankYouCertificateModalProps {
  account: StudentAccountState;
  onClose: () => void;
}

export function ThankYouCertificateModal({ account, onClose }: ThankYouCertificateModalProps) {
  const [downloading, setDownloading] = useState(false);
  const {
    profile,
    points,
    thankYouCertificateCode,
    thankYouCertificateIssuedAt,
    milestoneCertificates,
  } = account;
  const level = getStudentLevel(points);
  const latestMilestone =
    milestoneCertificates && milestoneCertificates.length > 0
      ? milestoneCertificates[milestoneCertificates.length - 1]
      : null;
  const issueDate = new Date(
    latestMilestone?.issuedAt ?? thankYouCertificateIssuedAt ?? Date.now()
  ).toLocaleDateString('ar-OM');
  const certCode = latestMilestone?.code ?? thankYouCertificateCode ?? 'THK-1000';
  const milestoneLabel = latestMilestone?.tierTitle ?? 'إنجاز الألف نقطة التراكمي';

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 1130;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Crisp ivory background
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Outer royal navy border
      ctx.strokeStyle = '#0B1F3A';
      ctx.lineWidth = 22;
      ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

      // Inner gold border
      ctx.strokeStyle = '#C69214';
      ctx.lineWidth = 5;
      ctx.strokeRect(68, 68, canvas.width - 136, canvas.height - 136);

      // Corner accents
      ctx.fillStyle = '#C69214';
      const corners = [
        [68, 68],
        [canvas.width - 96, 68],
        [68, canvas.height - 96],
        [canvas.width - 96, canvas.height - 96],
      ];
      for (const [cx, cy] of corners) {
        ctx.fillRect(cx, cy, 28, 28);
      }

      // Load and draw official school logo
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const targetW = 190;
          const targetH = 140;
          ctx.drawImage(img, (canvas.width - targetW) / 2, 104, targetW, targetH);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = '/assets/aistudio/image_f3c8f827_341f4b09.jpg';
      });

      ctx.direction = 'rtl';
      ctx.textAlign = 'center';

      // Ministry & School header
      ctx.fillStyle = '#047857';
      ctx.font = 'bold 26px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText('سلطنة عُمان · وزارة التربية والتعليم', canvas.width / 2, 285);

      ctx.fillStyle = '#0B1F3A';
      ctx.font = 'bold 42px "Cairo", sans-serif';
      ctx.fillText('مدرسة أحمد بن النظر للتعليم الأساسي (5-10)', canvas.width / 2, 345);

      // Gold divider
      ctx.fillStyle = '#C69214';
      ctx.fillRect(canvas.width / 2 - 180, 378, 360, 4);

      // Certificate title
      ctx.fillStyle = '#B45309';
      ctx.font = 'bold 32px "Cairo", sans-serif';
      ctx.fillText(`شهادة شكر وتقدير فورية — ${milestoneLabel}`, canvas.width / 2, 445);

      // Body prose
      ctx.fillStyle = '#334155';
      ctx.font = '600 30px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText('تتقدم مدرسة أحمد بن النظر للتعليم الأساسي بجزيل الشكر والتقدير إلى الطالب المتميز:', canvas.width / 2, 520);

      // Student Triple Name
      ctx.fillStyle = '#0B1F3A';
      ctx.font = 'bold 54px "Cairo", sans-serif';
      ctx.fillText(profile.name, canvas.width / 2, 605);

      // Grade & Section
      ctx.fillStyle = '#1E293B';
      ctx.font = 'bold 30px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(
        `المقيد بـ ${profile.grade} · الشعبة ${profile.section} · اللقب: ${level.title}`,
        canvas.width / 2,
        670
      );

      // Points Highlight Box
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(canvas.width / 2 - 330, 710, 660, 96);
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 3;
      ctx.strokeRect(canvas.width / 2 - 330, 710, 660, 96);

      ctx.fillStyle = '#78350F';
      ctx.font = 'bold 34px "Cairo", sans-serif';
      ctx.fillText(`الرصيد المحقق: ${points} نقطة متميزة`, canvas.width / 2, 772);

      // Footer signatures
      ctx.fillStyle = '#475569';
      ctx.font = '600 24px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(`تاريخ الإصدار: ${issueDate}`, canvas.width - 280, 945);
      ctx.fillText(`كود التوثيق: ${certCode}`, 280, 945);

      ctx.fillStyle = '#0B1F3A';
      ctx.font = 'bold 28px "Cairo", sans-serif';
      ctx.fillText('توقيع وختم: إدارة مدرسة أحمد بن النظر للتعليم الأساسي', canvas.width / 2, 995);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `شهادة_شكر_${profile.name.replace(/\s+/g, '_')}.png`;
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
      aria-labelledby="thank-you-cert-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 overflow-y-auto"
    >
      <ConfettiCanvas />

      <div className="relative w-full max-w-3xl my-auto">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق نافذة الشهادة"
          className="no-print absolute -top-3 -left-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0B1F3A] shadow-md hover:bg-slate-100 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Certificate Frame */}
        <section className="print-only-certificate rounded-3xl border-4 border-[#0B1F3A] bg-white p-5 sm:p-10 shadow-2xl">
          <div className="rounded-2xl border-2 border-amber-500/80 bg-[#FFFDF9] p-6 sm:p-8 text-center space-y-5">
            <div className="flex flex-col items-center gap-3">
              <div className="h-20 w-28 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5">
                <img
                  src="/assets/aistudio/image_f3c8f827_341f4b09.jpg"
                  alt="شعار مدرسة أحمد بن النظر للتعليم الأساسي"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="text-xs font-semibold text-emerald-700">
                  سلطنة عُمان · وزارة التربية والتعليم
                </p>
                <h2
                  id="thank-you-cert-title"
                  className="font-display text-xl sm:text-2xl font-extrabold text-[#0B1F3A] mt-1"
                >
                  مدرسة أحمد بن النظر للتعليم الأساسي (5-10)
                </h2>
              </div>
            </div>

            <div className="mx-auto h-px w-40 bg-amber-400" aria-hidden="true" />

            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-sm font-extrabold text-amber-700">
                <Award className="h-5 w-5 shrink-0" />
                <span>شهادة شكر وتقدير فورية · {milestoneLabel}</span>
              </div>
              <p className="text-sm text-slate-600">
                تشهد مدرسة أحمد بن النظر للتعليم الأساسي بالتميز العلمي والمثابرة للطالب:
              </p>
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">
                {profile.name}
              </p>
              <p className="text-sm font-semibold text-slate-700">
                {profile.grade} · الشعبة {profile.section} · اللقب المستحق:{' '}
                <span className="text-amber-800">{level.title}</span>
              </p>
            </div>

            <div className="mx-auto max-w-md rounded-2xl border border-amber-300 bg-amber-50/90 px-6 py-4">
              <div className="text-xs font-semibold text-amber-800">الرصيد التراكمي المحقق</div>
              <div className="font-display text-3xl font-extrabold text-[#0B1F3A] tabular-nums mt-0.5">
                {points} نقطة
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
              <span>تاريخ الإصدار: {issueDate}</span>
              <span className="font-bold text-[#0B1F3A]">
                اعتماد: إدارة مدرسة أحمد بن النظر للتعليم الأساسي
              </span>
              <span className="font-mono font-bold text-[#0B1F3A] tabular-nums">
                {certCode}
              </span>
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="no-print mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={downloading}
            onClick={() => void handleDownloadPng()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-800 transition-colors cursor-pointer whitespace-nowrap shadow-md disabled:opacity-60"
          >
            {downloading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span>تحميل الشهادة كصورة (PNG)</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-6 py-3 text-sm font-bold text-white hover:bg-amber-700 transition-colors cursor-pointer whitespace-nowrap shadow-md"
          >
            <Printer className="h-4 w-4" />
            <span>طباعة الشهادة مباشرة</span>
          </button>
        </div>
      </div>
    </div>
  );
}
