// ==============================================================================
// بيانات وهمية (Mock Data)
// تُستخدم تلقائياً عندما لا يكون مفتاح API-Football مضبوطاً،
// حتى يعمل التطبيق ويُعرض في وضع العرض التوضيحي (Demo).
// ==============================================================================
import type { Fixture } from '@/types/football';

function makeFixture(
  id: number,
  homeName: string,
  awayName: string,
  homeGoals: number | null,
  awayGoals: number | null,
  statusShort: string,
  statusLong: string,
  elapsed: number | null,
  leagueName: string,
  dateOffsetMinutes: number
): Fixture {
  const date = new Date(Date.now() + dateOffsetMinutes * 60_000).toISOString();
  return {
    fixture: {
      id,
      referee: 'الحكم المعين',
      timezone: 'UTC',
      date,
      timestamp: Math.floor(Date.parse(date) / 1000),
      venue: { id: null, name: 'الملعب الرئيسي', city: 'المدينة' },
      status: { long: statusLong, short: statusShort, elapsed },
    },
    league: {
      id: 39,
      name: leagueName,
      country: 'دولي',
      logo: 'https://media.api-sports.io/football/leagues/39.png',
      flag: null,
      season: 2024,
      round: 'الجولة 20',
    },
    teams: {
      home: {
        id: id * 10 + 1,
        name: homeName,
        logo: `https://media.api-sports.io/football/teams/${id * 10 + 1}.png`,
      },
      away: {
        id: id * 10 + 2,
        name: awayName,
        logo: `https://media.api-sports.io/football/teams/${id * 10 + 2}.png`,
      },
    },
    goals: { home: homeGoals, away: awayGoals },
    score: {
      halftime: { home: homeGoals, away: awayGoals },
      fulltime: { home: null, away: null },
      extratime: { home: null, away: null },
      penalty: { home: null, away: null },
    },
  };
}

export const MOCK_LIVE_FIXTURES: Fixture[] = [
  makeFixture(1, 'ريال مدريد', 'برشلونة', 2, 1, '2H', 'Second Half', 67, 'الدوري الإسباني', -67),
  makeFixture(2, 'مانشستر سيتي', 'ليفربول', 0, 0, '1H', 'First Half', 23, 'الدوري الإنجليزي', -23),
  makeFixture(3, 'بايرن ميونخ', 'دورتموند', 3, 2, '2H', 'Second Half', 81, 'الدوري الألماني', -81),
  makeFixture(4, 'الهلال', 'النصر', 1, 1, 'HT', 'Halftime', 45, 'دوري روشن السعودي', -45),
];

export const MOCK_UPCOMING_FIXTURES: Fixture[] = [
  makeFixture(5, 'باريس سان جيرمان', 'مارسيليا', null, null, 'NS', 'Not Started', null, 'الدوري الفرنسي', 60),
  makeFixture(6, 'يوفنتوس', 'إنتر ميلان', null, null, 'NS', 'Not Started', null, 'الدوري الإيطالي', 120),
  makeFixture(7, 'تشيلسي', 'أرسنال', null, null, 'NS', 'Not Started', null, 'الدوري الإنجليزي', 180),
  makeFixture(8, 'الأهلي', 'الزمالك', null, null, 'NS', 'Not Started', null, 'الدوري المصري', 240),
];

/** هل مفتاح API مضبوط؟ يحدد استخدام البيانات الحقيقية أو الوهمية */
export function isApiConfigured(): boolean {
  return Boolean(process.env.API_FOOTBALL_KEY);
}
