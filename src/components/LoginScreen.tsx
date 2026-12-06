import { useState, type FormEvent } from 'react';
import { BookOpen, Clock3, Trophy, ArrowLeft, ShieldCheck, Presentation } from 'lucide-react';
import { GRADES, SECTIONS } from '../data/subjects';
import type { GradeLevel, SectionName, StudentProfile } from '../types';
import { validateTripleName } from '../utils/storage';

interface LoginScreenProps {
  initialProfile?: StudentProfile | null;
  onLogin: (profile: StudentProfile) => void;
  onOpenClassroom: () => void;
}

export function LoginScreen({ initialProfile, onLogin, onOpenClassroom }: LoginScreenProps) {
  const [name, setName] = useState(initialProfile?.name ?? '');
  const [grade, setGrade] = useState<GradeLevel | ''>(initialProfile?.grade ?? '');
  const [section, setSection] = useState<SectionName | ''>(initialProfile?.section ?? '');
  const [error, setError] = useState('');

  const nameCheck = validateTripleName(name);
  const isComplete = nameCheck.valid && grade !== '' && section !== '';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const check = validateTripleName(name);
    if (!check.valid) {
      setError(check.error || 'يرجى إدخال الاسم الثلاثي المكون من 3 كلمات بالضبط.');
      return;
    }
    if (!grade) {
      setError('يرجى اختيار الصف الدراسي (من الخامس إلى العاشر).');
      return;
    }
    if (!section) {
      setError('يرجى اختيار الشعبة الدراسية (من 1 إلى 9).');
      return;
    }
    setError('');
    onLogin({
      name: check.normalized,
      grade,
      section,
    });
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        {/* Right Column (RTL Start): Fast Login Form */}
        <section
          id="login-form"
          className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm"
        >
          <div>
            <div className="flex items-center gap-4 mb-6">
              <div className="h-16 w-20 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shrink-0">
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
                <h1 className="font-display text-2xl font-extrabold text-[#0B1F3A]">
                  مركز مصادر التعلم بمدرسة أحمد بن النظر
                </h1>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-600 mb-6">
              أدخل <strong className="font-semibold text-[#0B1F3A]">اسمك الثلاثي</strong> وصفك
              وشعبتك للانضمام إلى منصة التحدي الذكية. يُحفظ حسابك تلقائياً لاسترجاع نقاطك وأوسمتك
              عند عودتك لاحقاً بالبيانات نفسها.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="student-name"
                    className="block text-sm font-semibold text-[#0B1F3A]"
                  >
                    الاسم الثلاثي فقط (الأول + الأب + القبيلة) <span className="text-red-600">*</span>
                  </label>
                  <span
                    className={`text-[11px] font-bold tabular-nums ${
                      nameCheck.wordCount === 3
                        ? 'text-emerald-700'
                        : nameCheck.wordCount > 0
                        ? 'text-amber-700'
                        : 'text-slate-400'
                    }`}
                  >
                    {nameCheck.wordCount} / 3 كلمات
                  </span>
                </div>
                <input
                  id="student-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="مثال: سالم محمد الحارثي"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition-colors"
                />
                <p className="mt-1.5 text-[11px] text-slate-500">
                  يُشترط إدخال 3 كلمات بالضبط لتكوين مفتاح حسابك الدائم.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="student-grade"
                    className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    الصف الدراسي <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="student-grade"
                    required
                    value={grade}
                    onChange={(e) => {
                      setGrade(e.target.value as GradeLevel | '');
                      if (error) setError('');
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-[#0B1F3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition-colors"
                  >
                    <option value="">اختر الصف...</option>
                    {GRADES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="student-section"
                    className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    الشعبة الدراسية <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="student-section"
                    required
                    value={section}
                    onChange={(e) => {
                      setSection(e.target.value as SectionName | '');
                      if (error) setError('');
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-[#0B1F3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition-colors"
                  >
                    <option value="">اختر الشعبة...</option>
                    {SECTIONS.map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isComplete
                    ? 'bg-[#0B1F3A] text-white hover:bg-[#132B4D] shadow-sm'
                    : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                }`}
              >
                <span>دخول المنصة واسترجاع التقدم</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-4 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={onOpenClassroom}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-900 hover:bg-amber-100 transition-colors cursor-pointer"
              >
                <Presentation className="h-4 w-4 text-amber-700 shrink-0" />
                <span>دخول المعلم: وضع مسابقات الحصة (للسبورة الذكية)</span>
              </button>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>الصفوف المستهدفة: 5 – 10</span>
            <span className="inline-flex items-center gap-1.5 text-[#0B1F3A] font-medium">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              <span>حفظ تلقائي دائم</span>
            </span>
          </div>
        </section>

        {/* Left Column (RTL End): Architectural Showcase & Challenge Rules */}
        <section className="lg:col-span-7 flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#0B1F3A] text-white shadow-sm">
          <div className="relative h-64 sm:h-80 lg:flex-1 overflow-hidden bg-[#132B4D]">
            <img
              src="/src/assets/images/hero_oman_learning_1796050206292.jpg"
              alt="مركز مصادر التعلم في مدرسة أحمد بن النظر بسلطنة عُمان"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A] via-[#0B1F3A]/55 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <p className="text-xs font-semibold text-amber-300 mb-2">
                تحدي المتميزين · مركز مصادر التعلم
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-snug text-white">
                اجمع 1000 نقطة واستلم شهادة الشكر الفورية
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 divide-y divide-white/10 sm:grid-cols-3 sm:divide-y-0 sm:divide-x sm:divide-x-reverse bg-[#0B1F3A]">
            <div className="p-5 sm:p-6">
              <div className="flex items-center gap-2 text-amber-400 mb-2">
                <BookOpen className="h-4 w-4 shrink-0" />
                <span className="text-xs font-bold">نقاط سريعة ومجزية</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                +50 يومياً، +50 لكل إجابة، +100 لإنهاء الاختبار، +150 لتحدي اليوم، و+50 للملخصات.
              </p>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-center gap-2 text-amber-400 mb-2">
                <Clock3 className="h-4 w-4 shrink-0" />
                <span className="text-xs font-bold">وقت مفتوح للتركيز</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                لا يوجد مؤقت تنازلي؛ فكّر بهدوء ثم راجع خطوات الحل بالتفصيل بعد كل اختبار.
              </p>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-center gap-2 text-amber-400 mb-2">
                <Trophy className="h-4 w-4 shrink-0" />
                <span className="text-xs font-bold">شهادة فورية ولقب عالم</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                عند 1000 نقطة تحصل على شهادة شكر قابلة للتحميل، ووسام العلامة الكاملة عند 25/25.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
