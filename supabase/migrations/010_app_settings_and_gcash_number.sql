-- App settings (public read, admin write)
-- Used for configurable values like the destination GCash number.

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Anyone can read settings (needed for public donate page)
DROP POLICY IF EXISTS "App settings are viewable by everyone" ON app_settings;
CREATE POLICY "App settings are viewable by everyone"
ON app_settings
FOR SELECT
USING (true);

-- Only admin can manage settings
DROP POLICY IF EXISTS "CDRRMO admin can manage app settings" ON app_settings;
CREATE POLICY "CDRRMO admin can manage app settings"
ON app_settings
FOR ALL
USING (auth.jwt()->>'email' = 'admin123@gmail.com')
WITH CHECK (auth.jwt()->>'email' = 'admin123@gmail.com');

-- Default destination GCash number (changeable by admin)
INSERT INTO app_settings (key, value)
VALUES ('gcash_number', '09936147411')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;


