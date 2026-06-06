// ==============================================================================
// تعريفات الأنواع (TypeScript Types) لبيانات api-football
// تطابق بنية الاستجابة الفعلية لـ API-Football v3
// المرجع: https://www.api-football.com/documentation-v3
// ==============================================================================

/** الغلاف العام لأي استجابة من api-football */
export interface ApiFootballResponse<T> {
  get: string;
  parameters: Record<string, string>;
  errors: string[] | Record<string, string>;
  results: number;
  paging: {
    current: number;
    total: number;
  };
  response: T;
}

/** معلومات الفريق */
export interface Team {
  id: number;
  name: string;
  logo: string;
  winner?: boolean | null;
}

/** معلومات الدوري / البطولة */
export interface League {
  id: number;
  name: string;
  country: string;
  logo: string;
  flag: string | null;
  season: number;
  round?: string;
}

/** حالة المباراة */
export interface FixtureStatus {
  long: string; // مثال: "Match Finished" / "First Half"
  short: string; // مثال: "FT" / "1H" / "HT" / "NS" / "LIVE"
  elapsed: number | null; // الدقيقة الحالية للمباراة الجارية
}

/** النتيجة (الأهداف) */
export interface Goals {
  home: number | null;
  away: number | null;
}

/** بيانات المباراة الأساسية */
export interface FixtureInfo {
  id: number;
  referee: string | null;
  timezone: string;
  date: string; // ISO 8601
  timestamp: number;
  venue: {
    id: number | null;
    name: string | null;
    city: string | null;
  };
  status: FixtureStatus;
}

/** المباراة الكاملة كما تعيدها نقطة /fixtures */
export interface Fixture {
  fixture: FixtureInfo;
  league: League;
  teams: {
    home: Team;
    away: Team;
  };
  goals: Goals;
  score: {
    halftime: Goals;
    fulltime: Goals;
    extratime: Goals;
    penalty: Goals;
  };
}

/** صف في جدول الترتيب */
export interface StandingRow {
  rank: number;
  team: Team;
  points: number;
  goalsDiff: number;
  group: string;
  form: string; // مثال: "WWDLW"
  status: string;
  description: string | null;
  all: StandingStats;
  home: StandingStats;
  away: StandingStats;
  update: string;
}

export interface StandingStats {
  played: number;
  win: number;
  draw: number;
  lose: number;
  goals: {
    for: number;
    against: number;
  };
}

/** استجابة جدول الترتيب */
export interface LeagueStandings {
  league: League & {
    standings: StandingRow[][];
  };
}

/** حدث في المباراة (هدف، بطاقة، تبديل...) */
export interface FixtureEvent {
  time: {
    elapsed: number;
    extra: number | null;
  };
  team: Team;
  player: {
    id: number | null;
    name: string | null;
  };
  assist: {
    id: number | null;
    name: string | null;
  };
  type: 'Goal' | 'Card' | 'subst' | 'Var';
  detail: string; // مثال: "Normal Goal" / "Yellow Card" / "Substitution 1"
  comments: string | null;
}

/** إحصائية واحدة لفريق */
export interface StatItem {
  type: string; // مثال: "Shots on Goal" / "Ball Possession"
  value: number | string | null;
}

/** إحصائيات المباراة لكل فريق */
export interface FixtureStatistics {
  team: Team;
  statistics: StatItem[];
}

/** لاعب في التشكيلة */
export interface LineupPlayer {
  player: {
    id: number;
    name: string;
    number: number;
    pos: string | null; // G / D / M / F
    grid: string | null; // مثال: "1:1"
  };
}

/** تشكيلة فريق */
export interface FixtureLineup {
  team: Team & { colors?: unknown };
  formation: string; // مثال: "4-3-3"
  startXI: LineupPlayer[];
  substitutes: LineupPlayer[];
  coach: {
    id: number;
    name: string;
    photo: string;
  };
}

/** حالات المباراة الحية (تستخدم لتصفية live) */
export const LIVE_STATUSES = ['1H', '2H', 'HT', 'ET', 'BT', 'P', 'LIVE'] as const;

/** تحديد ما إذا كانت المباراة جارية الآن */
export function isLiveFixture(status: FixtureStatus): boolean {
  return (LIVE_STATUSES as readonly string[]).includes(status.short);
}
