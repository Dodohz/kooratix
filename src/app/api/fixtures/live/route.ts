// ==============================================================================
// API Route: /api/fixtures/live
// يعيد المباريات الجارية حالياً. يعمل كوسيط (proxy) آمن:
//   - يحفظ مفتاح API في الخادم (لا يصل للمتصفح)
//   - يطبّق الكاش
//   - يرجع البيانات الوهمية تلقائياً إذا لم يُضبط المفتاح
// ==============================================================================
import { NextResponse } from 'next/server';
import { getLiveFixtures, ApiFootballError } from '@/services/apiFootball';
import { MOCK_LIVE_FIXTURES, isApiConfigured } from '@/services/mockData';

// يجب أن تعمل ديناميكياً (لا static) لأنها تجلب بيانات حية
export const dynamic = 'force-dynamic';

export async function GET() {
  // وضع العرض التوضيحي عند غياب المفتاح
  if (!isApiConfigured()) {
    return NextResponse.json({
      source: 'mock',
      count: MOCK_LIVE_FIXTURES.length,
      data: MOCK_LIVE_FIXTURES,
    });
  }

  try {
    const fixtures = await getLiveFixtures();
    return NextResponse.json({
      source: 'api',
      count: fixtures.length,
      data: fixtures,
    });
  } catch (err) {
    const status = err instanceof ApiFootballError ? err.statusCode ?? 500 : 500;
    const message =
      err instanceof Error ? err.message : 'خطأ غير معروف أثناء جلب المباريات الجارية';
    return NextResponse.json({ error: message, data: [] }, { status });
  }
}
