import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { GrainReading, NewReadingInput } from '../types/grain';
import { calculateHealthScore, isAlertTriggered, validateReadingInput } from '../utils/calculations';
import { INITIAL_MOCK_READINGS } from '../utils/mockData';

const LOCAL_STORAGE_KEY = 'grain_readings_store_v1';
const SUPABASE_URL_KEY = 'grain_supabase_url';
const SUPABASE_KEY_KEY = 'grain_supabase_key';

let supabaseClient: SupabaseClient | null = null;

// Initialize Supabase if keys exist
export function initSupabase(url?: string, key?: string): SupabaseClient | null {
  const envUrl = url || import.meta.env.VITE_SUPABASE_URL || localStorage.getItem(SUPABASE_URL_KEY) || '';
  const envKey = key || import.meta.env.VITE_SUPABASE_ANON_KEY || localStorage.getItem(SUPABASE_KEY_KEY) || '';

  if (envUrl && envKey && envUrl.startsWith('http')) {
    try {
      supabaseClient = createClient(envUrl, envKey);
      if (url && key) {
        localStorage.setItem(SUPABASE_URL_KEY, url);
        localStorage.setItem(SUPABASE_KEY_KEY, key);
      }
      return supabaseClient;
    } catch (e) {
      console.warn('Failed to initialize Supabase client:', e);
      supabaseClient = null;
    }
  } else {
    supabaseClient = null;
  }
  return null;
}

// Get stored Supabase credentials
export function getStoredSupabaseConfig() {
  const url = import.meta.env.VITE_SUPABASE_URL || localStorage.getItem(SUPABASE_URL_KEY) || '';
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY || localStorage.getItem(SUPABASE_KEY_KEY) || '';
  return { url, key, isConnected: !!supabaseClient };
}

// Clear Supabase credentials
export function clearSupabaseConfig() {
  localStorage.removeItem(SUPABASE_URL_KEY);
  localStorage.removeItem(SUPABASE_KEY_KEY);
  supabaseClient = null;
}

// Initialize on module load
initSupabase();

export function getSupabaseClient(): SupabaseClient | null {
  if (!supabaseClient) {
    initSupabase();
  }
  return supabaseClient;
}

export const supabase = {
  from(table: string) {
    const client = getSupabaseClient();
    if (client) {
      return client.from(table);
    }
    const envUrl = import.meta.env.VITE_SUPABASE_URL || localStorage.getItem(SUPABASE_URL_KEY) || 'https://placeholder.supabase.co';
    const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || localStorage.getItem(SUPABASE_KEY_KEY) || 'placeholder';
    const tempClient = createClient(envUrl, envKey);
    return tempClient.from(table);
  }
};

/**
 * Fetch readings from Supabase or fallback mock storage
 */
export async function fetchReadings(): Promise<{ data: GrainReading[]; isRealSupabase: boolean; error: string | null }> {
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from('grain_readings')
        .select('*')
        .order('recorded_at', { ascending: false });

      if (error) {
        console.error('Supabase fetch error:', error);
        return { data: getLocalStorageReadings(), isRealSupabase: false, error: `Supabase error: ${error.message}. Falling back to local data.` };
      }

      if (data) {
        return {
          data: data.map((item: any) => ({
            reading_id: String(item.reading_id),
            warehouse_id: String(item.warehouse_id),

            humidity_pct: item.humidity_pct === null ? 0 : Number(item.humidity_pct),
            temperature_c: item.temperature_c === null ? 0 : Number(item.temperature_c),
            alert_flag: Boolean(item.alert_flag),
            health_score: Number(item.health_score ?? calculateHealthScore(Number(item.humidity_pct))),
            recorded_at: String(item.recorded_at || new Date().toISOString()),
          })),
          isRealSupabase: true,
          error: null,
        };
      }
    } catch (err: any) {
      return { data: getLocalStorageReadings(), isRealSupabase: false, error: err?.message || 'Network error connecting to Supabase.' };
    }
  }

  // Fallback to local storage
  return { data: getLocalStorageReadings(), isRealSupabase: false, error: null };
}

/**
 * Insert a new reading to Supabase or local storage
 */
export async function insertReading(input: NewReadingInput): Promise<{ data: GrainReading | null; error: string | null }> {
  // Validate business rules
  const validation = validateReadingInput(input.warehouse_id, input.humidity_pct, input.temperature_c);
  if (!validation.isValid) {
    const errorMsg = Object.values(validation.errors).join(', ');
    return { data: null, error: `Validation Error: ${errorMsg}` };
  }

  const healthScore = calculateHealthScore(input.humidity_pct);
  const alertFlag = isAlertTriggered(input.humidity_pct, input.temperature_c);
  const now = new Date().toISOString();

  if (supabaseClient) {
    try {
      const newRow = {
        warehouse_id: input.warehouse_id.trim().toUpperCase(),
        humidity_pct: Number(input.humidity_pct),
        temperature_c: Number(input.temperature_c),
        alert_flag: alertFlag,
        health_score: healthScore,
        recorded_at: now,
      };

      const { data, error } = await supabaseClient
        .from('grain_readings')
        .insert([newRow])
        .select()
        .single();

      if (error) {
        return { data: null, error: `Supabase Insert Failed: ${error.message}` };
      }

      const formatted: GrainReading = {
        reading_id: String(data.reading_id),
        warehouse_id: String(data.warehouse_id),
        humidity_pct: Number(data.humidity_pct),
        temperature_c: Number(data.temperature_c),
        alert_flag: Boolean(data.alert_flag),
        health_score: Number(data.health_score),
        recorded_at: String(data.recorded_at),
      };

      // Sync local storage as well
      saveReadingToLocalStorage(formatted);
      return { data: formatted, error: null };
    } catch (err: any) {
      return { data: null, error: err?.message || 'Failed to insert to Supabase' };
    }
  }

  // Local storage fallback
  const mockReading: GrainReading = {
    reading_id: `rd-${Date.now()}`,
    warehouse_id: input.warehouse_id.trim().toUpperCase(),
    humidity_pct: Number(input.humidity_pct),
    temperature_c: Number(input.temperature_c),
    alert_flag: alertFlag,
    health_score: healthScore,
    recorded_at: now,
  };

  saveReadingToLocalStorage(mockReading);
  return { data: mockReading, error: null };
}

/**
 * Local storage helper functions
 */
function getLocalStorageReadings(): GrainReading[] {
  const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_MOCK_READINGS));
    return INITIAL_MOCK_READINGS;
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    return INITIAL_MOCK_READINGS;
  }
}

function saveReadingToLocalStorage(reading: GrainReading) {
  const current = getLocalStorageReadings();
  const updated = [reading, ...current];
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
}

export function resetMockData(): GrainReading[] {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_MOCK_READINGS));
  return INITIAL_MOCK_READINGS;
}
