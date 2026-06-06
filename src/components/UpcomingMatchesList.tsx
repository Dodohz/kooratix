'use client';

// قائمة المباريات القادمة (تحديث كل دقيقة)
import { useUpcomingFixtures } from '@/hooks/useFixtures';
import { MatchCard } from './MatchCard';

export function UpcomingMatchesList() {
  const { fixtures, isLoading, isError } = useUpcomingFixtures(12);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-xl border border-slate-700/50 bg-surface-card"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <p className="text-sm text-live">
        تعذّر تحميل المباريات القادمة: {isError.message}
      </p>
    );
  }

  if (fixtures.length === 0) {
    return <p className="text-slate-400">لا توجد مباريات قادمة.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {fixtures.map((fixture) => (
        <MatchCard key={fixture.fixture.id} fixture={fixture} />
      ))}
    </div>
  );
}
