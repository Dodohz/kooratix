// ==============================================================================
// خدمة الاتصال بـ API-Football
// تحتوي على:
//   - دالة fetch مركزية مع معالجة أخطاء شاملة (Error Handling)
//   - تكامل مع نظام الكاش لتقليل الطلبات
//   - دوال عالية المستوى لكل نوع بيانات (مباريات، ترتيب، إحصائيات...)
//
// مهم: هذا الملف يعمل على الخادم فقط (Server-Side) حتى لا يُكشف المفتاح.
// لا تستورده داخل مكونات "use client".
// ==============================================================================

import { cache, CACHE_TTL } from '@/lib/cache';
import type {
  ApiFootballResponse,
  Fixture,
  LeagueStandings,
  FixtureEvent,
  FixtureStatistics,
  FixtureLineup,
} from '@/types/football';

// -------------------------- الإعدادات من متغيرات البيئة ----------------------
const API_KEY = process.env.API_FOOTBALL_KEY;
const BASE_URL =
  process.env.API_FOOTBALL_BASE_URL ?? 'https://v3.football.api-sports.io';
const HOST_TYPE = process.env.API_FOOTBALL_HOST_TYPE ?? 'direct';

// -------------------------- أخطاء مخصصة ----------------------------------------
/** خطأ مخصص يحمل تفاصيل استجابة الـ API */
export class ApiFootballError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ApiFootballError';
  }
}

// -------------------------- بناء رؤوس الطلب -----------------------------------
function buildHeaders(): HeadersInit {
  if (!API_KEY) {
    throw new ApiFootballError(
      'مفتاح API-Football غير موجود. تأكد من ضبط المتغير API_FOOTBALL_KEY في البيئة.'
    );
  }

  // الفرق بين الاتصال المباشر و RapidAPI هو في اسم رأس المصادقة
  if (HOST_TYPE === 'rapidapi') {
    return {
      'x-rapidapi-key': API_KEY,
      'x-rapidapi-host': 'api-football-v1.p.rapidapi.com',
    };
  }

  // الاتصال المباشر عبر api-sports.io
  return {
    'x-apisports-key': API_KEY,
  };
}

// -------------------------- الدالة المركزية للطلب -----------------------------
/**
 * دالة fetch داخلية موحّدة مع:
 *  - بناء الـ query string
 *  - timeout عبر AbortController
 *  - إعادة المحاولة (retry) عند أخطاء الشبكة المؤقتة
 *  - معالجة شاملة للأخطاء (HTTP + أخطاء منطق الـ API)
 *  - تكامل الكاش
 */
async function apiFetch<T>(
  endpoint: string,
  params: Record<string, string | number> = {},
  ttlSeconds: number = CACHE_TTL.STATIC
): Promise<T> {
  // بناء عنوان الطلب الكامل مع البارامترات
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    searchParams.append(key, String(value));
  }
  const queryString = searchParams.toString();
  const url = `${BASE_URL}${endpoint}${queryString ? `?${queryString}` : ''}`;

  // مفتاح الكاش = العنوان الكامل (فريد لكل مجموعة بارامترات)
  const cacheKey = url;

  return cache.wrap<T>(cacheKey, ttlSeconds, async () => {
    const MAX_RETRIES = 2;
    let lastError: unknown;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      // إعداد timeout لمنع تعليق الطلبات
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10_000); // 10 ثوانٍ

      try {
        const res = await fetch(url, {
          headers: buildHeaders(),
          signal: controller.signal,
          // Next.js: نتحكم في الكاش يدوياً عبر نظامنا الخاص
          cache: 'no-store',
        });
        clearTimeout(timeoutId);

        // معالجة أكواد HTTP الخاصة
        if (res.status === 429) {
          // تجاوز حد الطلبات - لا فائدة من إعادة المحاولة فوراً
          throw new ApiFootballError(
            'تم تجاوز الحد المسموح من الطلبات (Rate Limit). حاول لاحقاً أو فعّل الكاش.',
            429
          );
        }

        if (res.status === 401 || res.status === 403) {
          throw new ApiFootballError(
            'مفتاح API غير صالح أو منتهي الصلاحية. تحقق من API_FOOTBALL_KEY.',
            res.status
          );
        }

        if (!res.ok) {
          throw new ApiFootballError(
            `فشل طلب الـ API بكود ${res.status}`,
            res.status
          );
        }

        const data = (await res.json()) as ApiFootballResponse<T>;

        // api-football قد يعيد 200 مع وجود أخطاء منطقية في حقل errors
        if (
          data.errors &&
          ((Array.isArray(data.errors) && data.errors.length > 0) ||
            (!Array.isArray(data.errors) &&
              Object.keys(data.errors).length > 0))
        ) {
          throw new ApiFootballError(
            'أعاد الـ API خطأً منطقياً.',
            res.status,
            data.errors
          );
        }

        return data.response;
      } catch (err) {
        clearTimeout(timeoutId);
        lastError = err;

        // أخطاء المصادقة و Rate Limit لا نعيد المحاولة فيها
        if (
          err instanceof ApiFootballError &&
          (err.statusCode === 401 ||
            err.statusCode === 403 ||
            err.statusCode === 429)
        ) {
          throw err;
        }

        // إذا كانت آخر محاولة، نرمي الخطأ
        if (attempt === MAX_RETRIES) break;

        // تأخير تصاعدي قبل إعادة المحاولة (exponential backoff)
        await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
      }
    }

    // فشلت كل المحاولات
    if (lastError instanceof ApiFootballError) throw lastError;
    throw new ApiFootballError(
      'تعذّر الاتصال بـ API-Football بعد عدة محاولات.',
      undefined,
      lastError
    );
  });
}

// ==============================================================================
// الدوال عالية المستوى (Public API)
// ==============================================================================

/** جلب جميع المباريات الجارية حالياً (Live) */
export async function getLiveFixtures(): Promise<Fixture[]> {
  return apiFetch<Fixture[]>('/fixtures', { live: 'all' }, CACHE_TTL.LIVE);
}

/** جلب مباريات تاريخ معين بصيغة YYYY-MM-DD */
export async function getFixturesByDate(date: string): Promise<Fixture[]> {
  return apiFetch<Fixture[]>('/fixtures', { date }, CACHE_TTL.UPCOMING);
}

/** جلب المباريات القادمة (next) - عدد محدد من المباريات */
export async function getUpcomingFixtures(count = 20): Promise<Fixture[]> {
  return apiFetch<Fixture[]>('/fixtures', { next: count }, CACHE_TTL.UPCOMING);
}

/** جلب تفاصيل مباراة واحدة عبر معرّفها */
export async function getFixtureById(id: number): Promise<Fixture | null> {
  const res = await apiFetch<Fixture[]>(
    '/fixtures',
    { id },
    CACHE_TTL.LIVE
  );
  return res[0] ?? null;
}

/** جلب أحداث مباراة (أهداف، بطاقات، تبديلات) */
export async function getFixtureEvents(
  fixtureId: number
): Promise<FixtureEvent[]> {
  return apiFetch<FixtureEvent[]>(
    '/fixtures/events',
    { fixture: fixtureId },
    CACHE_TTL.LIVE
  );
}

/** جلب إحصائيات مباراة لكل فريق */
export async function getFixtureStatistics(
  fixtureId: number
): Promise<FixtureStatistics[]> {
  return apiFetch<FixtureStatistics[]>(
    '/fixtures/statistics',
    { fixture: fixtureId },
    CACHE_TTL.LIVE
  );
}

/** جلب تشكيلات مباراة */
export async function getFixtureLineups(
  fixtureId: number
): Promise<FixtureLineup[]> {
  return apiFetch<FixtureLineup[]>(
    '/fixtures/lineups',
    { fixture: fixtureId },
    CACHE_TTL.STATIC
  );
}

/** جلب جدول ترتيب دوري لموسم معين */
export async function getStandings(
  leagueId: number,
  season: number
): Promise<LeagueStandings[]> {
  return apiFetch<LeagueStandings[]>(
    '/standings',
    { league: leagueId, season },
    CACHE_TTL.STATIC
  );
}
