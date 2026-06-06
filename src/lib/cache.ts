// ==============================================================================
// نظام الذاكرة المؤقتة (In-Memory Cache)
// الهدف: تقليل عدد الطلبات المرسلة إلى api-football لتوفير التكلفة
// (الخطط المجانية محدودة بعدد طلبات يومي).
//
// ملاحظة: هذا كاش في ذاكرة الخادم (مناسب جداً لـ Serverless لكل instance).
// للكاش المشترك بين عدة instances على Vercel استخدم Supabase/Redis
// (انظر src/lib/supabaseCache.ts كمثال).
// ==============================================================================

interface CacheEntry<T> {
  value: T;
  expiresAt: number; // طابع زمني بالميلي ثانية
}

class MemoryCache {
  private store = new Map<string, CacheEntry<unknown>>();

  /** جلب قيمة من الكاش (تعيد null إذا انتهت أو غير موجودة) */
  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      // انتهت صلاحية المدخل - نحذفه
      this.store.delete(key);
      return null;
    }
    return entry.value as T;
  }

  /** تخزين قيمة مع مدة صلاحية (TTL) بالثواني */
  set<T>(key: string, value: T, ttlSeconds: number): void {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  /** حذف مدخل معين */
  delete(key: string): void {
    this.store.delete(key);
  }

  /** مسح كامل الكاش */
  clear(): void {
    this.store.clear();
  }

  /**
   * الدالة الأهم: تغليف عملية الجلب بالكاش.
   * إذا وجدت القيمة في الكاش تعيدها مباشرة،
   * وإلا تنفذ دالة الجلب fetcher وتخزن النتيجة.
   */
  async wrap<T>(
    key: string,
    ttlSeconds: number,
    fetcher: () => Promise<T>
  ): Promise<T> {
    const cached = this.get<T>(key);
    if (cached !== null) {
      return cached;
    }
    const fresh = await fetcher();
    this.set(key, fresh, ttlSeconds);
    return fresh;
  }
}

// نصدّر نسخة واحدة (singleton) تُستخدم في كامل التطبيق
export const cache = new MemoryCache();

// مدد الكاش الافتراضية (قابلة للتهيئة عبر متغيرات البيئة)
export const CACHE_TTL = {
  // المباريات الجارية تتغير بسرعة - كاش قصير
  LIVE: Number(process.env.CACHE_TTL_LIVE ?? 30),
  // المباريات القادمة - كاش متوسط
  UPCOMING: 120,
  // البيانات الثابتة نسبياً (الترتيب، التشكيلات بعد بدء المباراة)
  STATIC: Number(process.env.CACHE_TTL_STATIC ?? 300),
  // البيانات شبه الدائمة (معلومات الفرق، الدوريات)
  LONG: 3600,
} as const;
