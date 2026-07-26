-- Grain Storage Humidity Monitoring System
-- Database Schema for Supabase / PostgreSQL

-- 1. Create table grain_readings
CREATE TABLE IF NOT EXISTS public.grain_readings (
    reading_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    warehouse_id VARCHAR(50) NOT NULL,
    humidity_pct NUMERIC(5,2) NOT NULL CHECK (humidity_pct >= 0 AND humidity_pct <= 100),
    temperature_c NUMERIC(5,2) NOT NULL CHECK (temperature_c >= 0 AND temperature_c <= 60),
    alert_flag BOOLEAN DEFAULT FALSE,
    health_score NUMERIC(5,2) NOT NULL,
    recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create index for fast searching by warehouse_id and ordering by recorded_at
CREATE INDEX IF NOT EXISTS idx_grain_readings_wh ON public.grain_readings(warehouse_id);
CREATE INDEX IF NOT EXISTS idx_grain_readings_time ON public.grain_readings(recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_grain_readings_alert ON public.grain_readings(alert_flag);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.grain_readings ENABLE ROW LEVEL SECURITY;

-- 4. Create RLS Policies (Allow public select & insert for monitoring app and IoT ESP32 sensors)
CREATE POLICY "Allow public read access to grain_readings"
    ON public.grain_readings FOR SELECT
    TO anon, authenticated
    USING (true);

CREATE POLICY "Allow public insert access to grain_readings"
    ON public.grain_readings FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        humidity_pct >= 0 AND humidity_pct <= 100 AND
        temperature_c >= 0 AND temperature_c <= 60
    );

-- 5. Trigger function to automatically calculate health_score and alert_flag on insert/update
CREATE OR REPLACE FUNCTION process_grain_reading()
RETURNS TRIGGER AS $$
BEGIN
    -- Formula: health_score = 100 - (humidity - 60) * 2
    IF NEW.humidity_pct <= 60 THEN
        NEW.health_score := 100.0;
    ELSE
        NEW.health_score := GREATEST(0.0, LEAST(100.0, 100.0 - (NEW.humidity_pct - 60.0) * 2.0));
    END IF;

    -- Alert flag trigger condition: humidity > 75% or high temperature
    NEW.alert_flag := (NEW.humidity_pct > 75.0 OR NEW.temperature_c >= 45.0);

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_process_grain_reading ON public.grain_readings;
CREATE TRIGGER trg_process_grain_reading
    BEFORE INSERT OR UPDATE ON public.grain_readings
    FOR EACH ROW
    EXECUTE FUNCTION process_grain_reading();

-- 6. Insert initial seed data
INSERT INTO public.grain_readings (warehouse_id, humidity_pct, temperature_c, recorded_at) VALUES
('WH-ALPHA-01', 78.4, 32.5, NOW() - INTERVAL '5 minutes'),
('WH-BETA-02', 68.2, 28.1, NOW() - INTERVAL '18 minutes'),
('WH-GAMMA-03', 52.0, 22.4, NOW() - INTERVAL '35 minutes'),
('WH-ALPHA-01', 76.1, 31.8, NOW() - INTERVAL '90 minutes'),
('WH-DELTA-04', 82.5, 34.0, NOW() - INTERVAL '2 hours'),
('WH-EPSILON-05', 48.9, 19.8, NOW() - INTERVAL '210 minutes'),
('WH-BETA-02', 64.5, 26.5, NOW() - INTERVAL '5 hours'),
('WH-GAMMA-03', 54.3, 23.1, NOW() - INTERVAL '8 hours');
