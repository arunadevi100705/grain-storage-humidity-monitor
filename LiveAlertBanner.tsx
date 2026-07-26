import React from 'react';
import { AlertOctagon, Wind, Fan } from 'lucide-react';
import type { GrainReading } from '../types/grain';
import { getStatusClassification, isValidHumidity } from '../utils/calculations';

interface LiveAlertBannerProps {
  readings: GrainReading[];
}

export const LiveAlertBanner: React.FC<LiveAlertBannerProps> = ({ readings }) => {
  const [isVentilating, setIsVentilating] = React.useState(false);

  const validReadings = readings.filter(r => isValidHumidity(r.humidity_pct));
  const dangerReadings = validReadings.filter(r => getStatusClassification(r.humidity_pct) === 'Danger' || r.humidity_pct > 75);
  const warningReadings = validReadings.filter(r => getStatusClassification(r.humidity_pct) === 'Warning');

  if (validReadings.length === 0 || (dangerReadings.length === 0 && warningReadings.length === 0)) {
    return null;
  }

  const criticalWarehouses = Array.from(new Set(dangerReadings.map(r => r.warehouse_id)));
  const highestHumidity = Math.max(...validReadings.map(r => r.humidity_pct));

  const isCritical = dangerReadings.length > 0;

  const handleToggleVentilation = () => {
    setIsVentilating((prev) => !prev);
  };

  return (
    <div className={`mb-6 rounded-2xl p-4 sm:p-5 border shadow-lg transition-all duration-300 ${
      isCritical
        ? 'bg-gradient-to-r from-red-500/10 via-rose-500/15 to-amber-500/10 border-red-500/30 text-red-950 dark:text-red-100 dark:from-red-950/60 dark:to-rose-950/40 shadow-red-500/5'
        : 'bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-yellow-500/10 border-amber-500/30 text-amber-950 dark:text-amber-100 dark:from-amber-950/50 dark:to-orange-950/30 shadow-amber-500/5'
    }`}>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        
        {/* Left Side: Alert Header & Message */}
        <div className="flex items-start space-x-3.5">
          <div className={`p-3 rounded-xl flex-shrink-0 animate-bounce ${
            isCritical ? 'bg-red-500 text-white shadow-md shadow-red-500/30' : 'bg-amber-500 text-white shadow-md shadow-amber-500/30'
          }`}>
            <AlertOctagon className="w-6 h-6" />
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <span className={`px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-full ${
                isCritical ? 'bg-red-600 text-white' : 'bg-amber-600 text-white'
              }`}>
                {isCritical ? 'CRITICAL ALERT' : 'WARNING'}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Peak Humidity: <strong className="text-slate-900 dark:text-white">{highestHumidity.toFixed(1)}%</strong>
              </span>
            </div>

            <h3 className="text-lg font-bold mt-1 flex items-center gap-2">
              <span>⚠ High Humidity Detected</span>
              <span className="text-sm font-normal opacity-90 hidden lg:inline">
                ({dangerReadings.length} reading{dangerReadings.length !== 1 ? 's' : ''} exceed 75% threshold)
              </span>
            </h3>

            <p className="text-sm mt-0.5 text-slate-700 dark:text-slate-300 font-medium">
              Affected Warehouses: {' '}
              <span className="font-bold underline decoration-amber-500 decoration-2">
                {criticalWarehouses.length > 0 ? criticalWarehouses.join(', ') : 'Multiple Units'}
              </span>
            </p>

            {isVentilating && (
              <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 text-xs font-bold rounded-lg shadow-sm animate-pulse">
                <Fan className="w-3.5 h-3.5 animate-spin text-emerald-600 dark:text-emerald-400" />
                <span>🌀 Ventilation Activated — Airflow running to reduce humidity</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Required Action Button */}
        <div className="w-full md:w-auto bg-white/70 dark:bg-slate-900/80 backdrop-blur-sm p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex items-center space-x-2 text-amber-700 dark:text-amber-400 font-semibold text-sm">
            <Wind className={`w-5 h-5 ${isVentilating ? 'text-emerald-500 animate-spin' : 'text-amber-500 animate-spin'}`} style={{ animationDuration: isVentilating ? '1.5s' : '4s' }} />
            <span>Action Required:</span>
          </div>

          <button
            onClick={handleToggleVentilation}
            className={`flex items-center justify-center space-x-2 font-bold text-sm px-4 py-2.5 rounded-xl shadow-md transition-all active:scale-95 cursor-pointer ${
              isVentilating
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/30 ring-2 ring-emerald-400'
                : 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/20'
            }`}
          >
            <Fan className={`w-4 h-4 ${isVentilating ? 'animate-spin text-white' : ''}`} style={{ animationDuration: '1.2s' }} />
            <span>{isVentilating ? 'Ventilation Activated' : 'Open Warehouse Ventilation'}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
