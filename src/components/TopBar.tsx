import { Award, Bell, LogOut, ArrowRight, Presentation } from 'lucide-react';

interface TopBarProps {
  mode: 'login' | 'home' | 'quiz' | 'result' | 'review' | 'teacher-login' | 'classroom';
  notificationsCount?: number;
  onOpenNotifications?: () => void;
  onOpenBadgesVault?: () => void;
  onLogout?: () => void;
  onExitView?: () => void;
  onOpenClassroom?: () => void;
  onNavigateSection?: (sectionId: string) => void;
}

export function TopBar({
  mode,
  notificationsCount = 0,
  onOpenNotifications,
  onOpenBadgesVault,
  onLogout,
  onExitView,
  onOpenClassroom,
  onNavigateSection,
}: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-2.5 sm:px-6">
        {/* Zone 1: Brand Wordmark with Official School Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-0.5">
            <img
              src="/assets/aistudio/image_f3c8f827_341f4b09.jpg"
              alt="شعار مدرسة أحمد بن النظر للتعليم الأساسي 5-10"
              className="h-full w-full object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <Award className="pointer-events-none absolute inset-0 m-auto h-5 w-5 text-emerald-700 -z-10" />
          </div>
          <span className="font-display text-lg font-extrabold tracking-tight text-[#0B1F3A] whitespace-nowrap shrink-0">
            منصة التحدي الذكية
          </span>
        </div>

        {/* Zone 2: Clean Single-Line Nav Links (Removed Summaries, Added Sanctuary + Badges Vault) */}
        {mode === 'home' && onNavigateSection && (
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => onNavigateSection('sanctuary-section')}
              className="hover:text-[#0B1F3A] hover:underline underline-offset-8 decoration-amber-500 decoration-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ملجأ النقاط
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('subjects-section')}
              className="hover:text-[#0B1F3A] hover:underline underline-offset-8 decoration-amber-500 decoration-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              المواد
            </button>
            {onOpenBadgesVault && (
              <button
                type="button"
                onClick={onOpenBadgesVault}
                className="hover:text-[#0B1F3A] hover:underline underline-offset-8 decoration-amber-500 decoration-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                الأوسمة والشهادات
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigateSection('mulhim-section')}
              className="hover:text-[#0B1F3A] hover:underline underline-offset-8 decoration-amber-500 decoration-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              المساعد مُلهم
            </button>
            {onOpenClassroom && (
              <button
                type="button"
                onClick={onOpenClassroom}
                className="inline-flex items-center gap-1.5 font-semibold text-amber-800 hover:text-[#0B1F3A] hover:underline underline-offset-8 decoration-amber-500 decoration-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Presentation className="h-4 w-4 shrink-0" />
                <span>مسابقات الحصة</span>
              </button>
            )}
          </nav>
        )}

        {mode === 'login' && (
          <nav
            aria-label="معلومات المنصة"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <span className="whitespace-nowrap shrink-0">مدرسة أحمد بن النظر (5-10)</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="whitespace-nowrap shrink-0">مركز مصادر التعلم</span>
            {onOpenClassroom && (
              <>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <button
                  type="button"
                  onClick={onOpenClassroom}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0B1F3A] hover:text-amber-700 hover:underline underline-offset-8 decoration-amber-500 decoration-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Presentation className="h-4 w-4 shrink-0 text-amber-600" />
                  <span>مسابقات الحصة (للمعلم)</span>
                </button>
              </>
            )}
          </nav>
        )}

        {mode === 'quiz' && (
          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
            <span>اختبار تنافسي مباشر</span>
            <span aria-hidden="true">·</span>
            <span>المساعد الذكي مغلق لضمان النزاهة</span>
          </div>
        )}

        {mode === 'result' && (
          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
            <span>النتيجة النهائية</span>
            <span aria-hidden="true">·</span>
            <span>مركز مصادر التعلم</span>
          </div>
        )}

        {mode === 'review' && (
          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
            <span>مراجعة الإجابات</span>
            <span aria-hidden="true">·</span>
            <span>طريقة الحل بالتفصيل</span>
          </div>
        )}

        {mode === 'teacher-login' && (
          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
            <span>بوابة المعلم</span>
            <span aria-hidden="true">·</span>
            <span>تسجيل الحصة والصف والشعبة</span>
          </div>
        )}

        {mode === 'classroom' && (
          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
            <span>وضع مسابقات الحصة</span>
            <span aria-hidden="true">·</span>
            <span>واجهة العرض للسبورة الذكية</span>
          </div>
        )}

        {/* Zone 3: Action Cluster */}
        <div className="flex items-center gap-2.5 shrink-0">
          {mode === 'home' && onOpenBadgesVault && (
            <button
              type="button"
              onClick={onOpenBadgesVault}
              aria-label="الأوسمة والشهادات"
              className="lg:hidden inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Award className="h-4 w-4 text-amber-700" />
              <span>الأوسمة</span>
            </button>
          )}

          {mode === 'home' && onOpenNotifications && (
            <button
              type="button"
              onClick={onOpenNotifications}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#0B1F3A] hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Bell className="h-4 w-4 text-amber-600 shrink-0" />
              <span>الإشعارات</span>
              {notificationsCount > 0 && (
                <span className="font-mono text-[11px] font-extrabold text-red-700 tabular-nums">
                  ({notificationsCount})
                </span>
              )}
            </button>
          )}

          {mode === 'home' && onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F3A]"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">تغيير الطالب</span>
            </button>
          )}

          {(mode === 'quiz' ||
            mode === 'result' ||
            mode === 'review' ||
            mode === 'teacher-login' ||
            mode === 'classroom') &&
            onExitView && (
              <button
                type="button"
                onClick={onExitView}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132B4D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
              >
                <ArrowRight className="h-4 w-4" />
                <span>العودة</span>
              </button>
            )}

          {mode === 'login' && (
            <a
              href="#login-form"
              className="inline-flex items-center rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132B4D] transition-colors whitespace-nowrap shrink-0"
            >
              تسجيل الدخول
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
