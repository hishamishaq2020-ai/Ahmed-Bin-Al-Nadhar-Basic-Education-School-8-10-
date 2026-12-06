import {
  AlertTriangle,
  Bell,
  BookOpenCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  X,
} from 'lucide-react';
import type { StudentAccountState, SubjectInfo } from '../types';
import { buildStudentNotifications, type StudentNotificationItem } from '../utils/storage';

interface NotificationsModalProps {
  account: StudentAccountState;
  onStartSubject: (subject: SubjectInfo) => void;
  onJumpToSection: (sectionId: string) => void;
  onClose: () => void;
}

export function NotificationsModal({
  account,
  onStartSubject,
  onJumpToSection,
  onClose,
}: NotificationsModalProps) {
  const notifications = buildStudentNotifications(account);

  const renderIcon = (kind: StudentNotificationItem['kind']) => {
    switch (kind) {
      case 'absence':
        return <UserCheck className="h-5 w-5 text-amber-600 shrink-0" />;
      case 'progress':
        return <TrendingUp className="h-5 w-5 text-emerald-700 shrink-0" />;
      case 'platform_new':
        return <Sparkles className="h-5 w-5 text-amber-600 shrink-0" />;
      case 'subject_missing':
      case 'subject_low':
        return <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />;
    }
  };

  const getContainerStyle = (kind: StudentNotificationItem['kind']) => {
    switch (kind) {
      case 'absence':
        return 'border-amber-300 bg-amber-50/70';
      case 'progress':
        return 'border-emerald-200 bg-emerald-50/60';
      case 'platform_new':
        return 'border-sky-200 bg-sky-50/60';
      case 'subject_missing':
      case 'subject_low':
        return 'border-red-200 bg-red-50/50';
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden my-auto max-h-[88vh] flex flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-[#0B1F3A] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <Bell className="h-5 w-5 text-amber-300 shrink-0" />
            <div>
              <h2 id="notifications-modal-title" className="font-display text-lg font-extrabold">
                مركز الإشعارات والتنبيهات الذكية
              </h2>
              <p className="text-xs text-slate-300">
                متابعة حضورك، تقدم مستواك، جديد المنصة، والمواد التي تحتاج إنجازاً
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الإشعارات"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6 space-y-3">
          {notifications.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${getContainerStyle(
                item.kind
              )}`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5">{renderIcon(item.kind)}</div>
                <div className="space-y-1">
                  <h3 className="font-display text-sm font-extrabold text-[#0B1F3A]">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-700">{item.message}</p>
                </div>
              </div>

              {item.actionSubject && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartSubject(item.actionSubject!);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2 text-xs font-bold text-white hover:bg-[#132B4D] shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <BookOpenCheck className="h-3.5 w-3.5" />
                  <span>ابدأ المادة</span>
                </button>
              )}

              {!item.actionSubject && item.actionSectionId && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onJumpToSection(item.actionSectionId!);
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0B1F3A] hover:bg-slate-100 shrink-0 cursor-pointer whitespace-nowrap"
                >
                  انتقل الآن
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
