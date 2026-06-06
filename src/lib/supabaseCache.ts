// ==============================================================================
// كاش دائم عبر Supabase (PostgreSQL)
//
// لماذا؟ على Vercel كل دالة Serverless تعمل في instance منفصل بذاكرة منفصلة،
// لذا الكاش في الذاكرة (cache.ts) لا يُشارك بين الطلبات على instances مختلفة.
// هذا الكاش يخزّن الاستجابات في جدول api_cache فيُشارك عالمياً ويقلّل
// استهلاك حصة api-football بشكل كبير.
//
// الاستخدام: غلّف نداء الـ API بـ wrapSupabaseCache بدل cache.wrap
// عندما تريد كاشاً مشتركاً (مثلاً لجدول الترتيب الثقيل).
// ==============================================================================
import { getSupabaseAdmin } from './supabase';

export async function getFromSupabaseCache<T>(key: string): Promise<T | null> {
  const sb = getSupabaseAdmin();
  if (!sb) return null;

  const { data, error } = await sb
    .from('api_cache')
    .select('payload, expires_at')
    .eq('cache_key', key)
    .single();

  if (error || !data) return null;
  if (new Date(data.expires_at).getTime() < Date.now()) return null;

  return data.payload as T;
}

export async function setSupabaseCache<T>(
  key: string,
  payload: T,
  ttlSeconds: number
): Promise<void> {
  const sb = getSupabaseAdmin();
  if (!sb) return;

  const expiresAt = new Date(Date.now() + ttlSeconds * 1000).toISOString();
  // upsert: تحديث أو إدراج
  await sb
    .from('api_cache')
    .upsert({ cache_key: key, payload, expires_at: expiresAt });
}

/** تغليف الجلب بالكاش الدائم */
export async function wrapSupabaseCache<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const cached = await getFromSupabaseCache<T>(key);
  if (cached !== null) return cached;

  const fresh = await fetcher();
  // لا ننتظر الكتابة حتى لا نبطئ الاستجابة (fire and forget)
  void setSupabaseCache(key, fresh, ttlSeconds);
  return fresh;
}
