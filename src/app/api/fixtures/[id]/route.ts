// ==============================================================================
// API Route: /api/fixtures/[id]
// يعيد تفاصيل مباراة واحدة + أحداثها + إحصائياتها + تشكيلاتها دفعة واحدة.
// ==============================================================================
import { NextResponse } from 'next/server';
import {
  getFixtureById,
  getFixtureEvents,
  getFixtureStatistics,
  getFixtureLineups,
  ApiFootballError,
} from '@/services/apiFootball';
import { MOCK_LIVE_FIXTURES, isApiConfigured } from '@/services/mockData';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const fixtureId = Number(params.id);

  if (Number.isNaN(fixtureId)) {
    return NextResponse.json({ error: 'معرّف المباراة غير صالح' }, { status: 400 });
  }

  // وضع العرض التوضيحي
  if (!isApiConfigured()) {
    const fixture =
      MOCK_LIVE_FIXTURES.find((f) => f.fixture.id === fixtureId) ??
      MOCK_LIVE_FIXTURES[0];
    return NextResponse.json({
      source: 'mock',
      data: { fixture, events: [], statistics: [], lineups: [] },
    });
  }

  try {
    // جلب البيانات بالتوازي لتسريع الاستجابة
    const [fixture, events, statistics, lineups] = await Promise.all([
      getFixtureById(fixtureId),
      getFixtureEvents(fixtureId),
      getFixtureStatistics(fixtureId),
      getFixtureLineups(fixtureId),
    ]);

    if (!fixture) {
      return NextResponse.json({ error: 'المباراة غير موجودة' }, { status: 404 });
    }

    return NextResponse.json({
      source: 'api',
      data: { fixture, events, statistics, lineups },
    });
  } catch (err) {
    const status = err instanceof ApiFootballError ? err.statusCode ?? 500 : 500;
    const message =
      err instanceof Error ? err.message : 'خطأ أثناء جلب تفاصيل المباراة';
    return NextResponse.json({ error: message }, { status });
  }
}
