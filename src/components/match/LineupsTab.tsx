// تبويب التشكيلات
import Image from 'next/image';
import type { FixtureLineup } from '@/types/football';

function TeamLineup({ lineup }: { lineup: FixtureLineup }) {
  return (
    <div className="flex-1">
      <div className="mb-3 flex items-center gap-2">
        <Image
          src={lineup.team.logo}
          alt={lineup.team.name}
          width={24}
          height={24}
          className="h-6 w-6 object-contain"
          unoptimized
        />
        <h3 className="font-bold text-white">{lineup.team.name}</h3>
        <span className="rounded bg-slate-700 px-2 py-0.5 text-xs text-slate-300">
          {lineup.formation}
        </span>
      </div>
      <ul className="space-y-1.5">
        {lineup.startXI.map((p) => (
          <li
            key={p.player.id}
            className="flex items-center gap-2 text-sm text-slate-300"
          >
            <span className="w-6 text-center text-xs text-slate-500">
              {p.player.number}
            </span>
            {p.player.name}
          </li>
        ))}
      </ul>
      {lineup.coach?.name && (
        <p className="mt-3 text-xs text-slate-400">المدرب: {lineup.coach.name}</p>
      )}
    </div>
  );
}

export function LineupsTab({ lineups }: { lineups: FixtureLineup[] }) {
  if (lineups.length < 2) {
    return (
      <p className="py-8 text-center text-slate-400">
        التشكيلات غير متوفرة بعد (عادة تُنشر قبل المباراة بنحو ساعة).
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6 sm:flex-row">
      <TeamLineup lineup={lineups[0]} />
      <div className="hidden w-px bg-slate-700/50 sm:block" />
      <TeamLineup lineup={lineups[1]} />
    </div>
  );
}
