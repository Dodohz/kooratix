// ==============================================================================
// مكون بطاقة المباراة الواحدة
// يعرض: الفريقين، الشعارات، النتيجة، الحالة (مباشر/الوقت)
// ==============================================================================
import Link from 'next/link';
import Image from 'next/image';
import type { Fixture } from '@/types/football';
import { isLiveFixture } from '@/types/football';
import { formatMatchTime, cn } from '@/lib/utils';
import { LiveBadge } from './LiveBadge';

function TeamRow({
  name,
  logo,
  goals,
  isWinner,
}: {
  name: string;
  logo: string;
  goals: number | null;
  isWinner: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <Image
          src={logo}
          alt={name}
          width={28}
          height={28}
          className="h-7 w-7 flex-shrink-0 object-contain"
          unoptimized
        />
        <span
          className={cn(
            'truncate text-sm',
            isWinner ? 'font-bold text-white' : 'text-slate-300'
          )}
        >
          {name}
        </span>
      </div>
      <span
        className={cn(
          'text-base tabular-nums',
          isWinner ? 'font-bold text-white' : 'text-slate-300'
        )}
      >
        {goals ?? '-'}
      </span>
    </div>
  );
}

export function MatchCard({ fixture }: { fixture: Fixture }) {
  const live = isLiveFixture(fixture.fixture.status);
  const finished = fixture.fixture.status.short === 'FT';
  const { home, away } = fixture.teams;
  const { home: homeGoals, away: awayGoals } = fixture.goals;

  return (
    <Link
      href={`/match/${fixture.fixture.id}`}
      className={cn(
        'block rounded-xl border border-slate-700/50 bg-surface-card p-4',
        'transition-all hover:border-primary/50 hover:bg-slate-800'
      )}
    >
      {/* رأس البطاقة: اسم الدوري + الحالة */}
      <div className="mb-3 flex items-center justify-between">
        <span className="truncate text-xs text-slate-400">
          {fixture.league.name}
        </span>
        {live ? (
          <LiveBadge elapsed={fixture.fixture.status.elapsed} />
        ) : finished ? (
          <span className="text-xs font-semibold text-slate-500">انتهت</span>
        ) : (
          <span className="text-xs font-semibold text-primary-light">
            {formatMatchTime(fixture.fixture.date)}
          </span>
        )}
      </div>

      {/* الفريقان */}
      <div className="space-y-2">
        <TeamRow
          name={home.name}
          logo={home.logo}
          goals={homeGoals}
          isWinner={!!homeGoals && !!awayGoals && homeGoals > awayGoals}
        />
        <TeamRow
          name={away.name}
          logo={away.logo}
          goals={awayGoals}
          isWinner={!!homeGoals && !!awayGoals && awayGoals > homeGoals}
        />
      </div>
    </Link>
  );
}
