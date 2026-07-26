import { useState, useEffect, useMemo, useCallback } from 'react';
import { ExternalLink } from 'lucide-react';
import { Header } from './components/Header';
import { LiveAlertBanner } from './components/LiveAlertBanner';
import { StatCards } from './components/StatCards';
import { AddReadingModal } from './components/AddReadingModal';
import { ReadingsTable } from './components/ReadingsTable';
import Charts from './components/Charts';
import { Esp32SimulatorWidget } from './components/Esp32SimulatorWidget';
import { WokwiIntegrationModal } from './components/WokwiIntegrationModal';
import { SupabaseSetupModal } from './components/SupabaseSetupModal';

import type { GrainReading, NewReadingInput, DashboardStats } from './types/grain';
import { fetchReadings, insertReading } from './lib/supabase';
import { getStatusClassification, isValidHumidity } from './utils/calculations';

export function App() {
  const [readings, setReadings] = useState<GrainReading[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isRealSupabase, setIsRealSupabase] = useState<boolean>(false);

  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Modal visibility states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isWokwiModalOpen, setIsWokwiModalOpen] = useState(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);

  // Sync dark mode class on document
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Load readings from database / mock engine
  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchReadings();
      setReadings(result.data);
      setIsRealSupabase(result.isRealSupabase);
      if (result.error) {
        setError(result.error);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load readings');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Compute dashboard metrics using ONLY valid readings (humidity 0-100%)
  const stats: DashboardStats = useMemo(() => {
    const totalReadings = readings.length;
    const validReadings = readings.filter(r => isValidHumidity(r.humidity_pct));
    const invalidReadingsCount = totalReadings - validReadings.length;
    const validReadingsCount = validReadings.length;
    const hasValidReadings = validReadingsCount > 0;

    if (!hasValidReadings) {
      return {
        totalReadings,
        validReadingsCount: 0,
        invalidReadingsCount,
        activeAlerts: 0,
        avgHumidity: 0,
        peakHumidity: 0,
        avgTemperature: 0,
        criticalWarehouseCount: 0,
        hasValidReadings: false,
      };
    }

    const activeAlerts = validReadings.filter(
      r => r.alert_flag || getStatusClassification(r.humidity_pct) === 'Danger' || r.humidity_pct > 75
    ).length;

    const peakHumidity = Math.max(...validReadings.map(r => r.humidity_pct));

    const sumHumidity = validReadings.reduce((acc, r) => acc + r.humidity_pct, 0);
    const sumTemp = validReadings.reduce((acc, r) => acc + r.temperature_c, 0);

    const criticalWarehouses = new Set(
      validReadings
        .filter(r => getStatusClassification(r.humidity_pct) === 'Danger' || r.humidity_pct > 75)
        .map(r => r.warehouse_id)
    );

    return {
      totalReadings,
      validReadingsCount,
      invalidReadingsCount,
      activeAlerts,
      avgHumidity: sumHumidity / validReadingsCount,
      peakHumidity,
      avgTemperature: sumTemp / validReadingsCount,
      criticalWarehouseCount: criticalWarehouses.size,
      hasValidReadings: true,
    };
  }, [readings]);

  const avgHealthScore = useMemo(() => {
    const validReadings = readings.filter(r => isValidHumidity(r.humidity_pct));
    if (validReadings.length === 0) return 0;
    const sum = validReadings.reduce((acc, r) => acc + r.health_score, 0);
    return sum / validReadings.length;
  }, [readings]);

  // Add Reading Handler
  const handleAddReading = async (input: NewReadingInput) => {
    const result = await insertReading(input);
    if (result.data) {
      setReadings(prev => [result.data!, ...prev]);
      return { success: true };
    }
    return { success: false, error: result.error || 'Failed to add reading' };
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      
      {/* Header Bar */}
      <Header
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onOpenWokwiModal={() => setIsWokwiModalOpen(true)}
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
        onRefresh={loadData}
        isRealSupabase={isRealSupabase}
        isLoading={isLoading}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Live High Humidity Alert Banner */}
        <LiveAlertBanner readings={readings} />

        {/* Dashboard Summary Stat Cards */}
        <StatCards stats={stats} avgHealthScore={avgHealthScore} />

        {/* Built-in ESP32 Hardware Simulator Widget */}
        <Esp32SimulatorWidget onPushReading={handleAddReading} />

        {/* Analytics Charts Component */}
        <div className="mb-8">
          <Charts />
        </div>

        {/* Main Grain Readings Table */}
        <ReadingsTable
          readings={readings}
          isLoading={isLoading}
          error={error}
          onRefresh={loadData}
        />

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 GrainGuard Monitor — Grain Storage Humidity & Temperature Control System</p>
          <div className="flex items-center space-x-4">
            <a
              href="https://wokwi.com/projects/470623986376064001"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline text-emerald-600 dark:text-emerald-400 font-semibold inline-flex items-center gap-1"
            >
              <span>Wokwi ESP32 Simulator</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <button onClick={() => setIsWokwiModalOpen(true)} className="hover:underline text-slate-600 dark:text-slate-400 font-medium">
              Setup Guide
            </button>
            <button onClick={() => setIsSupabaseModalOpen(true)} className="hover:underline text-indigo-600 dark:text-indigo-400 font-medium">
              Supabase SQL & API
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AddReadingModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddReading}
      />

      <WokwiIntegrationModal
        isOpen={isWokwiModalOpen}
        onClose={() => setIsWokwiModalOpen(false)}
      />

      <SupabaseSetupModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        onConfigUpdated={loadData}
      />

    </div>
  );
}

export default App;
