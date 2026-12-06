import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CalendarClock,
  GraduationCap,
  History,
  Presentation,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  GRADES,
  PERIODS,
  PERIOD_MAP,
  SECTIONS,
  SUBJECTS,
  SUBJECT_MAP,
  getSubjectDisplayTitle,
  getSubjectsForGrade,
} from '../data/subjects';
import type {
  ClassroomSessionState,
  GradeLevel,
  PeriodNumber,
  SectionName,
  SubjectId,
  TeacherProfile,
} from '../types';
import { listSavedClassroomSessions, stripTeacherPrefix, validateTeacherName } from '../utils/storage';

interface TeacherLoginScreenProps {
  initialTeacher?: TeacherProfile | null;
  onTeacherLogin: (teacher: TeacherProfile) => void;
  onBack: () => void;
}

export function TeacherLoginScreen({
  initialTeacher,
  onTeacherLogin,
  onBack,
}: TeacherLoginScreenProps) {
  const [rawName, setRawName] = useState(
    initialTeacher?.name ? stripTeacherPrefix(initialTeacher.name) : ''
  );
  const [period, setPeriod] = useState<PeriodNumber | ''>(initialTeacher?.period ?? '');
  const [grade, setGrade] = useState<GradeLevel | ''>(initialTeacher?.grade ?? '');
  const [section, setSection] = useState<SectionName | ''>(initialTeacher?.section ?? '');
  const [subjectId, setSubjectId] = useState<SubjectId | ''>(initialTeacher?.subjectId ?? '');
  const [error, setError] = useState('');

  const [savedSessions] = useState<ClassroomSessionState[]>(() => listSavedClassroomSessions());

  const cleanNamePreview = stripTeacherPrefix(rawName);
  const nameCheck = validateTeacherName(rawName);
  const availableSubjects = grade ? getSubjectsForGrade(grade) : SUBJECTS;
  const isComplete =
    nameCheck.valid && period !== '' && grade !== '' && section !== '' && subjectId !== '';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const check = validateTeacherName(rawName);
    if (!check.valid) {
      setError(check.error || 'يرجى كتابة الاسم والقبيلة بشكل صحيح.');
      return;
    }
    if (!period) {
      setError('يرجى اختيار الحصة الدراسية (من الحصة الأولى إلى السابعة).');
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
    if (!subjectId) {
      setError('يرجى اختيار المادة الدراسية لتجهيز أسئلة الحصة مباشرة.');
      return;
    }

    setError('');
    onTeacherLogin({
      name: check.cleanName,
      period,
      grade,
      section,
      subjectId,
    });
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10 space-y-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        {/* Teacher Authentication Form */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-4">
              <div className="h-14 w-18 overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shrink-0">
                <img
                  src="/assets/aistudio/image_f3c8f827_341f4b09.jpg"
                  alt="شعار مدرسة أحمد بن النظر للتعليم الأساسي 5-10"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="text-xs font-semibold text-amber-700">
                  بوابة المعلم الخاصة · مدرسة أحمد بن النظر (5–10)
                </p>
                <h1 className="font-display text-2xl font-extrabold text-[#0B1F3A]">
                  تسجيل دخول المعلم لمسابقات الحصة
                </h1>
              </div>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-600">
            الدخول لوضع السبورة الذكية مخصص للمعلمين؛ أدخل{' '}
            <strong className="text-[#0B1F3A]">اسمك والقبيلة</strong> فقط (كلمة{' '}
            <strong className="text-amber-700">أستاذ</strong> مضافة تلقائياً)، ثم اختر الحصة
            والصف والشعبة والمادة ليتم تجهيز اللوحة وحفظ تقدم الصف تلقائياً.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Teacher Name with Automatic Fixed "أستاذ" Prefix */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label htmlFor="teacher-name" className="text-sm font-semibold text-[#0B1F3A]">
                  اسم المعلم والقبيلة <span className="text-red-600">*</span>
                </label>
                {cleanNamePreview && (
                  <span className="text-xs font-bold text-emerald-700">
                    سيظهر الاسم: أستاذ {cleanNamePreview}
                  </span>
                )}
              </div>

              <div className="flex items-stretch overflow-hidden rounded-xl border border-slate-300 bg-slate-50 focus-within:border-[#0B1F3A] focus-within:bg-white focus-within:ring-2 focus-within:ring-amber-500/30 transition-all">
                <span
                  aria-hidden="true"
                  className="flex items-center justify-center bg-[#0B1F3A] px-4 text-sm font-extrabold text-amber-300 shrink-0 select-none"
                >
                  أستاذ
                </span>
                <input
                  id="teacher-name"
                  type="text"
                  required
                  value={rawName}
                  onChange={(e) => {
                    const cleaned = stripTeacherPrefix(e.target.value);
                    setRawName(e.target.value.startsWith('أستاذ ') ? cleaned : e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="اكتب الاسم والقبيلة فقط، مثال: خالد المعمري"
                  className="w-full bg-transparent px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                لا حاجة لكتابة كلمة "أستاذ"؛ اكتب الاسم الأول والقبيلة مباشرة.
              </p>
            </div>

            {/* Period (1-7) & Subject */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="teacher-period" className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                  الحصة الدراسية <span className="text-red-600">*</span>
                </label>
                <select
                  id="teacher-period"
                  required
                  value={period}
                  onChange={(e) => {
                    setPeriod(e.target.value as PeriodNumber | '');
                    if (error) setError('');
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-[#0B1F3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                >
                  <option value="">اختر الحصة (1 – 7)...</option>
                  {PERIODS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label} — {p.momentTag}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="teacher-subject" className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                  المادة الدراسية <span className="text-red-600">*</span>
                </label>
                <select
                  id="teacher-subject"
                  required
                  value={subjectId}
                  onChange={(e) => {
                    setSubjectId(e.target.value as SubjectId | '');
                    if (error) setError('');
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-[#0B1F3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                >
                  <option value="">اختر المادة...</option>
                  {availableSubjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {grade ? getSubjectDisplayTitle(sub, grade) : sub.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Grade (5-10) & Section (1-9) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="teacher-grade" className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                  الصف الدراسي <span className="text-red-600">*</span>
                </label>
                <select
                  id="teacher-grade"
                  required
                  value={grade}
                  onChange={(e) => {
                    const nextGrade = e.target.value as GradeLevel | '';
                    setGrade(nextGrade);
                    if (nextGrade && subjectId) {
                      const validForGrade = getSubjectsForGrade(nextGrade);
                      if (!validForGrade.some((s) => s.id === subjectId)) {
                        setSubjectId('');
                      }
                    }
                    if (error) setError('');
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-[#0B1F3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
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
                <label htmlFor="teacher-section" className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                  الشعبة <span className="text-red-600">*</span>
                </label>
                <select
                  id="teacher-section"
                  required
                  value={section}
                  onChange={(e) => {
                    setSection(e.target.value as SectionName | '');
                    if (error) setError('');
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-[#0B1F3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                >
                  <option value="">اختر الشعبة...</option>
                  {SECTIONS.map((sec) => (
                    <option key={sec} value={sec}>
                      الشعبة {sec}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
              >
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                  isComplete
                    ? 'bg-[#0B1F3A] text-white hover:bg-[#132B4D] shadow-sm'
                    : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                }`}
              >
                <span>دخول الحصة وفتح السبورة التفاعلية</span>
                <ArrowLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onBack}
                className="rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-bold text-[#0B1F3A] hover:bg-slate-100 cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </form>
        </section>

        {/* Classroom System Guide & Saved Previous Classes */}
        <aside className="lg:col-span-5 flex flex-col gap-6">
          <div className="rounded-2xl border border-slate-200 bg-[#0B1F3A] p-6 text-white shadow-sm space-y-4">
            <div className="flex items-center gap-2.5 text-amber-300">
              <Presentation className="h-5 w-5 shrink-0" />
              <h2 className="font-display text-lg font-extrabold">آلية مسابقة الحصة الصفية</h2>
            </div>

            <ul className="space-y-3 text-xs sm:text-sm text-slate-200 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <Users className="h-4 w-4 text-amber-400 shrink-0 mt-1" />
                <span>تنظيم الصف إلى مجموعات بأسماء يختارها المعلم وإمكانية الإضافة والتعديل.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CalendarClock className="h-4 w-4 text-amber-400 shrink-0 mt-1" />
                <span>
                  نظام <strong className="text-white">3 جولات رسمية</strong> (3 أسئلة لكل مجموعة) مع
                  عجلة اختيار دوّارة لاختيار المجموعة المجيبة ومؤقت زمني تنازلي.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <BookOpen className="h-4 w-4 text-amber-400 shrink-0 mt-1" />
                <span>سحب أسئلة جاهزة ومباشرة وفق المادة والصف المختارين مع كشف الإجابة.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <GraduationCap className="h-4 w-4 text-amber-400 shrink-0 mt-1" />
                <span>
                  إعلان النتائج النهائية في ختام الحصة مع إصدار{' '}
                  <strong className="text-amber-300">شهادة شكر وتقدير رسمية للمعلم</strong> على
                  عطائه.
                </span>
              </li>
            </ul>

            <div className="pt-3 border-t border-white/15 flex items-center gap-2 text-xs text-emerald-300">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>تُحفظ بيانات الحصص والصفوف والشعب تلقائياً لاسترجاعها لاحقاً.</span>
            </div>
          </div>

          {/* Saved Previous Periods */}
          {savedSessions.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#0B1F3A]">
                <History className="h-4 w-4 text-amber-600 shrink-0" />
                <span>الحصص المحفوظة سابقاً (استرجاع سريع)</span>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {savedSessions.slice(0, 6).map((sess) => {
                  const pInfo = PERIOD_MAP[sess.teacher.period];
                  const subInfo = SUBJECT_MAP[sess.teacher.subjectId];
                  return (
                    <button
                      key={sess.sessionKey}
                      type="button"
                      onClick={() => onTeacherLogin(sess.teacher)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-right hover:border-[#0B1F3A] hover:bg-white transition-colors cursor-pointer space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0B1F3A]">
                        <span>أستاذ {sess.teacher.name}</span>
                        <span className="text-amber-700">
                          {pInfo?.label} ·{' '}
                          {subInfo ? getSubjectDisplayTitle(subInfo, sess.teacher.grade) : ''}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600">
                        <span>
                          {sess.teacher.grade} / شعبة {sess.teacher.section}
                        </span>
                        <span className="tabular-nums">
                          الجولة {sess.currentRound}/{sess.maxRounds} · {sess.teams.length} مجموعات
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
