// ==============================================================================
// عميل Supabase
// يُستخدم لتخزين: المفضلة، المستخدمين، والكاش الدائم المشترك بين instances.
// ==============================================================================
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let _client: SupabaseClient | null = null;

/**
 * عميل عام (للمتصفح والخادم) باستخدام المفتاح العام.
 * نعيد null بأمان إذا لم تُضبط المتغيرات حتى لا ينهار التطبيق أثناء التطوير.
 */
export function getSupabase(): SupabaseClient | null {
  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }
  if (!_client) {
    _client = createClient(supabaseUrl, supabaseAnonKey);
  }
  return _client;
}

/**
 * عميل خادمي بمفتاح الخدمة (صلاحيات كاملة) - للعمليات الخادمية فقط.
 * لا تستخدمه في كود يصل إليه المتصفح.
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    return null;
  }
  return createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });
}
