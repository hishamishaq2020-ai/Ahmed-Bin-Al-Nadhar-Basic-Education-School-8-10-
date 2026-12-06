import { useState } from 'react';
import { Award, Download, Printer, X, Loader2 } from 'lucide-react';
import { PERIOD_MAP, SUBJECT_MAP, getSubjectDisplayTitle } from '../data/subjects';
import type { ClassroomTeamState, TeacherProfile } from '../types';
import { ConfettiCanvas } from './ConfettiCanvas';

interface TeacherCertificateModalProps {
  teacher: TeacherProfile;
  winningTeams: ClassroomTeamState[];
  totalRounds: number;
  onClose: () => void;
}

export function TeacherCertificateModal({
  teacher,
  winningTeams,
  totalRounds,
  onClose,
}: TeacherCertificateModalProps) {
  const [downloading, setDownloading] = useState(false);

  const periodInfo = PERIOD_MAP[teacher.period];
  const subjectInfo = SUBJECT_MAP[teacher.subjectId];
  const subjectName = subjectInfo
    ? getSubjectDisplayTitle(subjectInfo, teacher.grade)
    : '';
  const issueDate = new Date().toLocaleDateString('ar-OM');
  const winnersLine =
    winningTeams.length > 0
      ? winningTeams.map((t) => `${t.name} (${t.score}/${totalRounds})`).join(' و ')
      : 'جميع المجموعات المشاركة';

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 1130;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#0B1F3A';
      ctx.lineWidth = 22;
      ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

      ctx.strokeStyle = '#C69214';
      ctx.lineWidth = 5;
      ctx.strokeRect(68, 68, canvas.width - 136, canvas.height - 136);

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

      await new Promise<void>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          ctx.drawImage(img, (canvas.width - 190) / 2, 100, 190, 140);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = '/assets/aistudio/image_f3c8f827_341f4b09.jpg';
      });

      ctx.direction = 'rtl';
      ctx.textAlign = 'center';

      ctx.fillStyle = '#047857';
      ctx.font = 'bold 26px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText('سلطنة عُمان · وزارة التربية والتعليم', canvas.width / 2, 280);

      ctx.fillStyle = '#0B1F3A';
      ctx.font = 'bold 40px "Cairo", sans-serif';
      ctx.fillText('مدرسة أحمد بن النظر للتعليم الأساسي (5-10)', canvas.width / 2, 340);

      ctx.fillStyle = '#C69214';
      ctx.fillRect(canvas.width / 2 - 200, 372, 400, 4);

      ctx.fillStyle = '#B45309';
      ctx.font = 'bold 34px "Cairo", sans-serif';
      ctx.fillText('شهادة شكر وتقدير للمعلم المبدع', canvas.width / 2, 440);

      ctx.fillStyle = '#334155';
      ctx.font = '600 28px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(
        'تتقدم مدرسة أحمد بن النظر للتعليم الأساسي بخالص الشكر والتقدير إلى:',
        canvas.width / 2,
        510
      );

      ctx.fillStyle = '#0B1F3A';
      ctx.font = 'bold 52px "Cairo", sans-serif';
      ctx.fillText(`الأستاذ / ${teacher.name}`, canvas.width / 2, 590);

      ctx.fillStyle = '#1E293B';
      ctx.font = '600 27px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(
        `تقديراً لجهوده المخلصة وإدارته المتميزة لمسابقة ${subjectName} في ${periodInfo?.label ?? ''}`,
        canvas.width / 2,
        660
      );
      ctx.fillText(
        `لطلبة ${teacher.grade} / شعبة ${teacher.section} وإدخال روح الحماس والتنافس الشريف`,
        canvas.width / 2,
        708
      );

      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(canvas.width / 2 - 420, 750, 840, 88);
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 3;
      ctx.strokeRect(canvas.width / 2 - 420, 750, 840, 88);

      ctx.fillStyle = '#78350F';
      ctx.font = 'bold 28px "Cairo", sans-serif';
      ctx.fillText(`المجموعة الفائزة في الحصة: ${winnersLine}`, canvas.width / 2, 804);

      ctx.fillStyle = '#475569';
      ctx.font = '600 24px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(`تاريخ الحصة: ${issueDate}`, canvas.width - 280, 945);
      ctx.fillText('دمتَ منارةً للعلم والعطاء', 280, 945);

      ctx.fillStyle = '#0B1F3A';
      ctx.font = 'bold 28px "Cairo", sans-serif';
      ctx.fillText('إدارة مدرسة أحمد بن النظر للتعليم الأساسي', canvas.width / 2, 1000);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `شهادة_شكر_الأستاذ_${teacher.name.replace(/\s+/g, '_')}.png`;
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
      aria-labelledby="teacher-cert-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 overflow-y-auto"
    >
      <ConfettiCanvas />

      <div className="relative w-full max-w-3xl my-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق شهادة المعلم"
          className="no-print absolute -top-3 -left-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0B1F3A] shadow-md hover:bg-slate-100 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <section className="print-only-certificate rounded-3xl border-4 border-[#0B1F3A] bg-white p-5 sm:p-10 shadow-2xl">
          <div className="rounded-2xl border-2 border-amber-500/80 bg-[#FFFDF9] p-6 sm:p-8 text-center space-y-5">
            <div className="flex flex-col items-center gap-3">
              <div className="h-20 w-28 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5">
                <img
                  src="/assets/aistudio/image_f3c8f827_341f4b09.jpg"
                  alt="شعار مدرسة أحمد بن النظر للتعليم الأساسي 5-10"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="text-xs font-semibold text-emerald-700">
                  سلطنة عُمان · وزارة التربية والتعليم
                </p>
                <h2
                  id="teacher-cert-title"
                  className="font-display text-xl sm:text-2xl font-extrabold text-[#0B1F3A] mt-1"
                >
                  مدرسة أحمد بن النظر للتعليم الأساسي (5-10)
                </h2>
              </div>
            </div>

            <div className="mx-auto h-px w-40 bg-amber-400" aria-hidden="true" />

            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 text-sm font-extrabold text-amber-700">
                <Award className="h-5 w-5 shrink-0" />
                <span>شهادة شكر وتقدير للمعلم المتميز</span>
              </div>
              <p className="text-sm text-slate-600">
                تتقدم مدرسة أحمد بن النظر للتعليم الأساسي بخالص الشكر والامتنان على جهودكم
                وتفانيكم في هذه الحصة الممتعة إلى:
              </p>
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">
                الأستاذ / {teacher.name}
              </p>
              <p className="text-sm leading-relaxed text-slate-700 max-w-xl mx-auto">
                تقديراً لعطائه التربوي وإثرائه{' '}
                <strong className="text-[#0B1F3A]">{periodInfo?.label}</strong> لطلبة{' '}
                <strong className="text-[#0B1F3A]">
                  {teacher.grade} / شعبة {teacher.section}
                </strong>{' '}
                في مادة <strong className="text-[#0B1F3A]">{subjectName}</strong> بروح تفاعلية
                ملهمة صنعت الفارق في نفوس أبنائنا الطلبة.
              </p>
            </div>

            <div className="mx-auto max-w-lg rounded-2xl border border-amber-300 bg-amber-50/90 px-6 py-3.5">
              <div className="text-xs font-semibold text-amber-800">المجموعة المتوّجة في الحصة</div>
              <div className="font-display text-lg font-extrabold text-[#0B1F3A] mt-0.5">
                {winnersLine}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
              <span>تاريخ الإصدار: {issueDate}</span>
              <span className="font-bold text-[#0B1F3A]">
                إدارة مدرسة أحمد بن النظر للتعليم الأساسي
              </span>
              <span className="font-semibold text-emerald-700">شكراً لعطائكم المخلص</span>
            </div>
          </div>
        </section>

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
            <span>تحميل شهادة المعلم (PNG)</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-6 py-3 text-sm font-bold text-white hover:bg-amber-700 transition-colors cursor-pointer whitespace-nowrap shadow-md"
          >
            <Printer className="h-4 w-4" />
            <span>طباعة الشهادة</span>
          </button>
        </div>
      </div>
    </div>
  );
}
