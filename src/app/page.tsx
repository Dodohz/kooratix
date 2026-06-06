// ==============================================================================
// الصفحة الرئيسية
// تعرض: المباريات الجارية (Live) + المباريات القادمة
// ==============================================================================
import { Header } from '@/components/Header';
import { LiveMatchesList } from '@/components/LiveMatchesList';
import { UpcomingMatchesList } from '@/components/UpcomingMatchesList';

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-6">
        {/* قسم المباريات الجارية */}
        <section className="mb-10">
          <div className="mb-4 flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse-live rounded-full bg-live" />
            <h1 className="text-lg font-bold text-white">المباريات الجارية</h1>
          </div>
          <LiveMatchesList />
        </section>

        {/* قسم المباريات القادمة */}
        <section>
          <h2 className="mb-4 text-lg font-bold text-white">
            المباريات القادمة
          </h2>
          <UpcomingMatchesList />
        </section>
      </main>

      <footer className="mt-10 border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        البيانات مزوّدة عبر API-Football · بُني بـ Next.js + TypeScript
      </footer>
    </>
  );
}
