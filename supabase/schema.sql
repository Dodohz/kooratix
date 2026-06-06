-- ==============================================================================
-- مخطط قاعدة بيانات Supabase / PostgreSQL
-- نفّذ هذا في محرر SQL داخل لوحة Supabase (SQL Editor)
-- ==============================================================================

-- 1) جدول الكاش الدائم (مشترك بين كل instances على Vercel)
-- يُستخدم لتقليل الطلبات إلى api-football عبر تخزين الاستجابات.
CREATE TABLE IF NOT EXISTS api_cache (
  cache_key   TEXT PRIMARY KEY,
  payload     JSONB NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- فهرس على تاريخ الانتهاء لتسريع التنظيف
CREATE INDEX IF NOT EXISTS idx_api_cache_expires ON api_cache (expires_at);

-- 2) جدول المفضلة (فرق/دوريات يتابعها المستخدم)
CREATE TABLE IF NOT EXISTS user_favorites (
  id          BIGSERIAL PRIMARY KEY,
  user_id     UUID NOT NULL,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('team', 'league')),
  entity_id   INTEGER NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, entity_type, entity_id)
);

-- تفعيل أمان مستوى الصف (Row Level Security)
ALTER TABLE user_favorites ENABLE ROW LEVEL SECURITY;

-- سياسة: كل مستخدم يرى ويعدّل مفضلته فقط
CREATE POLICY "users manage own favorites"
  ON user_favorites
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 3) دالة تنظيف الكاش المنتهي (يمكن جدولتها عبر pg_cron)
CREATE OR REPLACE FUNCTION clean_expired_cache()
RETURNS void AS $$
BEGIN
  DELETE FROM api_cache WHERE expires_at < now();
END;
$$ LANGUAGE plpgsql;
