import React from 'react';
import { Database, AlertTriangle, Droplets, Thermometer, ShieldCheck, Flame, AlertCircle, AlertOctagon } from 'lucide-react';
import type { DashboardStats } from '../types/grain';

interface StatCardsProps {
  stats: DashboardStats;
  avgHealthScore: number;
}

export const StatCards: React.FC<StatCardsProps> = ({ stats, avgHealthScore }) => {
  return (
    <div className="mb-6 space-y-4">
      {/* Error handling banner if no valid readings are available */}
      {!stats.hasValidReadings && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-sm font-bold flex items-center justify-center gap-2 shadow-sm">
          <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 animate-pulse" />
          <span>No valid sensor readings available</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 sm:gap-5">
        
        {/* Card 1: Total Readings */}
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-200 group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Readings
              </p>
              <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1.5 tracking-tight">
                {stats.totalReadings}
              </h3>
            </div>
            <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
              <Database className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-indigo-600 dark:text-indigo-400 mr-1.5">Stored in DB</span>
            <span>All records</span>
          </div>
        </div>

        {/* Card 2: Invalid Readings (Excluded from calculations) */}
        <div className={`relative overflow-hidden rounded-2xl p-5 border shadow-sm hover:shadow-md transition-all duration-200 group ${
          stats.invalidReadingsCount > 0
            ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Invalid Readings
              </p>
              <h3 className={`text-3xl font-extrabold mt-1.5 tracking-tight ${
                stats.invalidReadingsCount > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-900 dark:text-white'
              }`}>
                {stats.invalidReadingsCount}
              </h3>
            </div>
            <div className={`p-3 rounded-2xl group-hover:scale-110 transition-transform ${
              stats.invalidReadingsCount > 0
                ? 'bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-400'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
            }`}>
              <AlertOctagon className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-amber-700 dark:text-amber-400 font-medium">
            <span>Out of 0-100% range (Ignored)</span>
          </div>
        </div>

        {/* Card 3: Peak Humidity (Calculated from valid readings) */}
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-200 group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Peak Humidity
              </p>
              <h3 className={`text-3xl font-extrabold mt-1.5 tracking-tight ${
                stats.hasValidReadings && stats.peakHumidity > 75
                  ? 'text-red-600 dark:text-red-400'
                  : stats.hasValidReadings && stats.peakHumidity >= 60
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}>
                {stats.hasValidReadings ? stats.peakHumidity.toFixed(1) : 'N/A'}<span className="text-xl font-semibold">%</span>
              </h3>
            </div>
            <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 group-hover:scale-110 transition-transform">
              <Flame className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-slate-500 dark:text-slate-400">
            <span>Highest valid sensor value</span>
          </div>
        </div>

        {/* Card 4: Average Humidity */}
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-200 group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Average Humidity
              </p>
              <h3 className={`text-3xl font-extrabold mt-1.5 tracking-tight ${
                stats.avgHumidity > 75 
                  ? 'text-red-600 dark:text-red-400' 
                  : stats.avgHumidity >= 60 
                  ? 'text-amber-600 dark:text-amber-400' 
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}>
                {stats.hasValidReadings ? stats.avgHumidity.toFixed(1) : '0.0'}<span className="text-xl font-semibold">%</span>
              </h3>
            </div>
            <div className="p-3 rounded-2xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 group-hover:scale-110 transition-transform">
              <Droplets className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Target: &lt;60% Safe</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Health: {avgHealthScore.toFixed(0)}/100
            </span>
          </div>
        </div>

        {/* Card 5: Active Alerts */}
        <div className={`relative overflow-hidden rounded-2xl p-5 border shadow-sm hover:shadow-md transition-all duration-200 group ${
          stats.activeAlerts > 0
            ? 'bg-gradient-to-br from-red-50 to-white dark:from-red-950/30 dark:to-slate-900 border-red-200 dark:border-red-900/50'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Active Alerts
              </p>
              <h3 className={`text-3xl font-extrabold mt-1.5 tracking-tight ${
                stats.activeAlerts > 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-white'
              }`}>
                {stats.activeAlerts}
              </h3>
            </div>
            <div className={`p-3 rounded-2xl group-hover:scale-110 transition-transform ${
              stats.activeAlerts > 0
                ? 'bg-red-100 dark:bg-red-900/60 text-red-600 dark:text-red-400 animate-pulse'
                : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
            }`}>
              {stats.activeAlerts > 0 ? <AlertTriangle className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs">
            {stats.activeAlerts > 0 ? (
              <span className="text-red-600 dark:text-red-400 font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping inline-block"></span>
                {stats.criticalWarehouseCount} warehouse(s) require attention
              </span>
            ) : (
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                ✓ All storage zones optimal
              </span>
            )}
          </div>
        </div>

        {/* Card 6: Average Temperature */}
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-200 group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Average Temp
              </p>
              <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1.5 tracking-tight">
                {stats.hasValidReadings ? stats.avgTemperature.toFixed(1) : '0.0'}<span className="text-xl font-semibold">°C</span>
              </h3>
            </div>
            <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform">
              <Thermometer className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-slate-500 dark:text-slate-400">
            <span>Safe limit: 0°C - 60°C</span>
          </div>
        </div>

      </div>
    </div>
  );
};
