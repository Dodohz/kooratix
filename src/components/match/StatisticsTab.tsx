// تبويب إحصائيات المباراة - يعرض شريط مقارنة لكل إحصائية بين الفريقين
import type { FixtureStatistics } from '@/types/football';

function StatBar({
  label,
  homeValue,
  awayValue,
}: {
  label: string;
  homeValue: number | string | null;
  awayValue: number | string | null;
}) {
  // تحويل القيم إلى أرقام للمقارنة (مع التعامل مع النسب مثل "55%")
  const home = parseFloat(String(homeValue ?? 0)) || 0;
  const away = parseFloat(String(awayValue ?? 0)) || 0;
  const total = home + away || 1;
  const homePct = (home / total) * 100;

  return (
    <div className="py-2">
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-semibold text-white">{homeValue ?? 0}</span>
        <span className="text-xs text-slate-400">{label}</span>
        <span className="font-semibold text-white">{awayValue ?? 0}</span>
      </div>
      <div className="flex h-1.5 overflow-hidden rounded-full bg-slate-700">
        <div className="bg-primary" style={{ width: `${homePct}%` }} />
        <div className="bg-live" style={{ width: `${100 - homePct}%` }} />
      </div>
    </div>
  );
}

export function StatisticsTab({ statistics }: { statistics: FixtureStatistics[] }) {
  if (statistics.length < 2) {
    return (
      <p className="py-8 text-center text-slate-400">
        لا تتوفر إحصائيات لهذه المباراة بعد.
      </p>
    );
  }

  const [homeStats, awayStats] = statistics;

  return (
    <div className="divide-y divide-slate-700/50">
      {homeStats.statistics.map((stat, idx) => (
        <StatBar
          key={stat.type}
          label={stat.type}
          homeValue={stat.value}
          awayValue={awayStats.statistics[idx]?.value}
        />
      ))}
    </div>
  );
}
