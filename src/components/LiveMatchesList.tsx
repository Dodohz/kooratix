'use client';

// ==============================================================================
// المكون المطلوب: قائمة/جدول المباريات الجارية (Live)
// يستخدم hook الـ SWR (useLiveFixtures) للتحديث اللحظي تلقائياً كل 15 ثانية.
// يتعامل مع حالات: التحميل، الخطأ، عدم وجود مباريات.
// ==============================================================================
import { useLiveFixtures } from '@/hooks/useFixtures';
import { MatchCard } from './MatchCard';

export function LiveMatchesList() {
  const { fixtures, isLoading, isError, source, refresh } = useLiveFixtures();

  // --- حالة التحميل الأولي ---
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-xl border border-slate-700/50 bg-surface-card"
          />
        ))}
      </div>
    );
  }

  // --- حالة الخطأ ---
  if (isError) {
    return (
      <div className="rounded-xl border border-live/30 bg-live-bg/10 p-6 text-center">
        <p className="text-sm text-live">
          تعذّر تحميل المباريات الجارية: {isError.message}
        </p>
        <button
          onClick={() => refresh()}
          className="mt-3 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }

  // --- لا توجد مباريات جارية الآن ---
  if (fixtures.length === 0) {
    return (
      <div className="rounded-xl border border-slate-700/50 bg-surface-card p-8 text-center">
        <p className="text-slate-400">لا توجد مباريات جارية في الوقت الحالي.</p>
      </div>
    );
  }

  // --- العرض الطبيعي ---
  return (
    <div>
      {source === 'mock' && (
        <p className="mb-3 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-400">
          وضع العرض التوضيحي (بيانات وهمية) — أضف المفتاح API_FOOTBALL_KEY لعرض
          البيانات الحقيقية.
        </p>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {fixtures.map((fixture) => (
          <MatchCard key={fixture.fixture.id} fixture={fixture} />
        ))}
      </div>
    </div>
  );
}
