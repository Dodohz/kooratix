'use client';

// ==============================================================================
// عرض تفاصيل المباراة الكامل (Client Component)
// يجمع: رأس النتيجة + تبويبات (الإحصائيات / الأحداث / التشكيلة)
// يحدّث البيانات لحظياً إذا كانت المباراة جارية.
// ==============================================================================
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useFixtureDetails } from '@/hooks/useFixtures';
import { isLiveFixture } from '@/types/football';
import { formatMatchTime, cn } from '@/lib/utils';
import { LiveBadge } from '@/components/LiveBadge';
import { StatisticsTab } from './StatisticsTab';
import { EventsTab } from './EventsTab';
import { LineupsTab } from './LineupsTab';

type Tab = 'events' | 'stats' | 'lineups';

const TABS: { key: Tab; label: string }[] = [
  { key: 'events', label: 'الأحداث' },
  { key: 'stats', label: 'الإحصائيات' },
  { key: 'lineups', label: 'التشكيلة' },
];

export function MatchDetailView({ id }: { id: string }) {
  const [activeTab, setActiveTab] = useState<Tab>('events');
  // أول طلب بافتراض أنها قد تكون حية، ثم نضبط حسب البيانات
  const { fixture, events, statistics, lineups, isLoading, isError } =
    useFixtureDetails(id, true);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 p-4">
        <div className="h-40 animate-pulse rounded-xl bg-surface-card" />
        <div className="h-64 animate-pulse rounded-xl bg-surface-card" />
      </div>
    );
  }

  if (isError || !fixture) {
    return (
      <div className="mx-auto max-w-3xl p-8 text-center">
        <p className="text-live">
          {isError?.message ?? 'تعذّر تحميل تفاصيل المباراة.'}
        </p>
        <Link href="/" className="mt-4 inline-block text-primary-light hover:underline">
          ← العودة للرئيسية
        </Link>
      </div>
    );
  }

  const live = isLiveFixture(fixture.fixture.status);
  const { home, away } = fixture.teams;

  return (
    <div className="mx-auto max-w-3xl p-4">
      <Link
        href="/"
        className="mb-4 inline-block text-sm text-slate-400 hover:text-white"
      >
        ← العودة
      </Link>

      {/* رأس المباراة */}
      <div className="rounded-xl border border-slate-700/50 bg-surface-card p-6">
        <div className="mb-4 text-center text-xs text-slate-400">
          {fixture.league.name} · {fixture.league.round}
        </div>
        <div className="flex items-center justify-around">
          {/* الفريق المضيف */}
          <div className="flex flex-1 flex-col items-center gap-2">
            <Image
              src={home.logo}
              alt={home.name}
              width={56}
              height={56}
              className="h-14 w-14 object-contain"
              unoptimized
            />
            <span className="text-center text-sm font-semibold text-white">
              {home.name}
            </span>
          </div>

          {/* النتيجة */}
          <div className="flex flex-col items-center px-4">
            <div className="text-3xl font-bold tabular-nums text-white">
              {fixture.goals.home ?? 0} - {fixture.goals.away ?? 0}
            </div>
            <div className="mt-2">
              {live ? (
                <LiveBadge elapsed={fixture.fixture.status.elapsed} />
              ) : fixture.fixture.status.short === 'FT' ? (
                <span className="text-xs text-slate-500">انتهت</span>
              ) : (
                <span className="text-xs text-primary-light">
                  {formatMatchTime(fixture.fixture.date)}
                </span>
              )}
            </div>
          </div>

          {/* الفريق الضيف */}
          <div className="flex flex-1 flex-col items-center gap-2">
            <Image
              src={away.logo}
              alt={away.name}
              width={56}
              height={56}
              className="h-14 w-14 object-contain"
              unoptimized
            />
            <span className="text-center text-sm font-semibold text-white">
              {away.name}
            </span>
          </div>
        </div>
      </div>

      {/* التبويبات */}
      <div className="mt-4 flex gap-1 rounded-xl border border-slate-700/50 bg-surface-card p-1">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'flex-1 rounded-lg py-2 text-sm font-semibold transition-colors',
              activeTab === tab.key
                ? 'bg-primary text-white'
                : 'text-slate-400 hover:text-white'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* محتوى التبويب */}
      <div className="mt-4 rounded-xl border border-slate-700/50 bg-surface-card p-4">
        {activeTab === 'events' && (
          <EventsTab events={events} fixture={fixture} />
        )}
        {activeTab === 'stats' && <StatisticsTab statistics={statistics} />}
        {activeTab === 'lineups' && <LineupsTab lineups={lineups} />}
      </div>
    </div>
  );
}
