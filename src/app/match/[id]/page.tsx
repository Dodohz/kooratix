// ==============================================================================
// صفحة تفاصيل المباراة - المسار /match/[id]
// ==============================================================================
import { Header } from '@/components/Header';
import { MatchDetailView } from '@/components/match/MatchDetailView';

export default function MatchPage({ params }: { params: { id: string } }) {
  return (
    <>
      <Header />
      <main className="min-h-screen">
        <MatchDetailView id={params.id} />
      </main>
    </>
  );
}
