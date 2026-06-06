'use client';

// ==============================================================================
// Hooks مبنية على SWR للتحديث اللحظي (Real-time via polling)
//
// استراتيجية التحديث:
//   - المباريات الجارية: refreshInterval قصير (15-30 ثانية) لمحاكاة اللحظية.
//   - المباريات القادمة: refreshInterval أطول (دقيقة).
//   - SWR يعيد التحقق تلقائياً عند العودة للنافذة (revalidateOnFocus).
//
// لماذا polling وليس WebSockets؟
//   api-football لا يوفر WebSocket رسمياً، لذا الـ polling عبر SWR هو
//   الحل العملي. الكاش في الخادم يحمي من استهلاك حصة الـ API.
//   (انظر التعليق في نهاية الملف لخيار WebSocket المتقدم.)
// ==============================================================================
import useSWR from 'swr';
import type {
  Fixture,
  FixtureEvent,
  FixtureStatistics,
  FixtureLineup,
} from '@/types/football';

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `فشل الطلب: ${res.status}`);
  }
  return res.json();
};

interface FixturesResponse {
  source: string;
  count: number;
  data: Fixture[];
}

/** المباريات الجارية مع تحديث كل 15 ثانية */
export function useLiveFixtures() {
  const { data, error, isLoading, mutate } = useSWR<FixturesResponse>(
    '/api/fixtures/live',
    fetcher,
    {
      refreshInterval: 15_000, // 15 ثانية
      revalidateOnFocus: true,
      dedupingInterval: 5_000,
    }
  );

  return {
    fixtures: data?.data ?? [],
    source: data?.source,
    isLoading,
    isError: error as Error | undefined,
    refresh: mutate,
  };
}

/** المباريات القادمة مع تحديث كل دقيقة */
export function useUpcomingFixtures(count = 20) {
  const { data, error, isLoading, mutate } = useSWR<FixturesResponse>(
    `/api/fixtures/upcoming?count=${count}`,
    fetcher,
    {
      refreshInterval: 60_000, // دقيقة
      revalidateOnFocus: true,
    }
  );

  return {
    fixtures: data?.data ?? [],
    source: data?.source,
    isLoading,
    isError: error as Error | undefined,
    refresh: mutate,
  };
}

interface FixtureDetailsResponse {
  source: string;
  data: {
    fixture: Fixture;
    events: FixtureEvent[];
    statistics: FixtureStatistics[];
    lineups: FixtureLineup[];
  };
}

/**
 * تفاصيل مباراة واحدة.
 * نمرر isLive لتحديد سرعة التحديث:
 *  - مباراة جارية: كل 15 ثانية (للأحداث اللحظية)
 *  - مباراة منتهية/قادمة: لا تحديث تلقائي
 */
export function useFixtureDetails(id: number | string, isLive = true) {
  const { data, error, isLoading, mutate } = useSWR<FixtureDetailsResponse>(
    id ? `/api/fixtures/${id}` : null,
    fetcher,
    {
      refreshInterval: isLive ? 15_000 : 0,
      revalidateOnFocus: true,
    }
  );

  return {
    fixture: data?.data.fixture,
    events: data?.data.events ?? [],
    statistics: data?.data.statistics ?? [],
    lineups: data?.data.lineups ?? [],
    isLoading,
    isError: error as Error | undefined,
    refresh: mutate,
  };
}

// ------------------------------------------------------------------------------
// خيار متقدم (WebSockets):
// إذا أردت لاحقاً تحديثاً حقيقياً بدون polling، أنشئ خادم WebSocket منفصل
// (مثلاً عبر socket.io على Render/Railway - وليس على Vercel Serverless)
// يقوم هو بعمل polling لـ api-football مركزياً ثم يبث التغييرات لكل العملاء.
// عندها يستبدل SWR بـ useEffect + socket.on('fixture:update', ...).
// ------------------------------------------------------------------------------
