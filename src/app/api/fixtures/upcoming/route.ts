// ==============================================================================
// API Route: /api/fixtures/upcoming
// يعيد المباريات القادمة.
// ==============================================================================
import { NextResponse } from 'next/server';
import { getUpcomingFixtures, ApiFootballError } from '@/services/apiFootball';
import { MOCK_UPCOMING_FIXTURES, isApiConfigured } from '@/services/mockData';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const count = Number(searchParams.get('count') ?? 20);

  if (!isApiConfigured()) {
    return NextResponse.json({
      source: 'mock',
      count: MOCK_UPCOMING_FIXTURES.length,
      data: MOCK_UPCOMING_FIXTURES,
    });
  }

  try {
    const fixtures = await getUpcomingFixtures(count);
    return NextResponse.json({
      source: 'api',
      count: fixtures.length,
      data: fixtures,
    });
  } catch (err) {
    const status = err instanceof ApiFootballError ? err.statusCode ?? 500 : 500;
    const message =
      err instanceof Error ? err.message : 'خطأ أثناء جلب المباريات القادمة';
    return NextResponse.json({ error: message, data: [] }, { status });
  }
}
