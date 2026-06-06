// تبويب أحداث المباراة لحظة بلحظة (timeline)
import type { FixtureEvent, Fixture } from '@/types/football';

function EventIcon({ type, detail }: { type: string; detail: string }) {
  if (type === 'Goal') return <span title="هدف">⚽</span>;
  if (type === 'Card')
    return (
      <span
        className={
          detail.includes('Yellow') ? 'text-yellow-400' : 'text-red-500'
        }
      >
        ▮
      </span>
    );
  if (type === 'subst') return <span title="تبديل">🔄</span>;
  return <span>•</span>;
}

export function EventsTab({
  events,
  fixture,
}: {
  events: FixtureEvent[];
  fixture: Fixture;
}) {
  if (events.length === 0) {
    return (
      <p className="py-8 text-center text-slate-400">لا توجد أحداث مسجلة بعد.</p>
    );
  }

  const homeId = fixture.teams.home.id;

  return (
    <div className="space-y-1">
      {events.map((event, idx) => {
        const isHome = event.team.id === homeId;
        return (
          <div
            key={idx}
            className={`flex items-center gap-3 rounded-lg p-2 ${
              isHome ? 'flex-row' : 'flex-row-reverse text-right'
            }`}
          >
            <span className="w-10 text-center text-xs font-bold text-primary-light">
              {event.time.elapsed}&apos;
            </span>
            <EventIcon type={event.type} detail={event.detail} />
            <div className={isHome ? 'text-left' : 'text-right'}>
              <p className="text-sm text-white">{event.player.name}</p>
              <p className="text-xs text-slate-400">{event.detail}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
