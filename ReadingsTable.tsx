import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  ArrowUpDown,
  Download,
  AlertTriangle,
  ShieldCheck,
  AlertOctagon,
  Inbox,
  AlertCircle,
  RefreshCcw
} from 'lucide-react';
import type { GrainReading, StatusClassification } from '../types/grain';
import { getStatusClassification, generateCSV, downloadCSV } from '../utils/calculations';

interface ReadingsTableProps {
  readings: GrainReading[];
  isLoading: boolean;
  error: string | null;
  onRefresh: () => void;
}

export const ReadingsTable: React.FC<ReadingsTableProps> = ({
  readings,
  isLoading,
  error,
  onRefresh,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | StatusClassification>('All');
  const [sortCriticalFirst, setSortCriticalFirst] = useState(true);

  // Filter & Sort Logic
  const filteredAndSortedReadings = useMemo(() => {
    let result = [...readings];

    // Search by Warehouse ID
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      result = result.filter(r => r.warehouse_id.toLowerCase().includes(term));
    }

    // Filter by Status
    if (statusFilter !== 'All') {
      result = result.filter(r => getStatusClassification(r.humidity_pct) === statusFilter);
    }

    // Sort Critical Readings First (Danger -> Warning -> Safe)
    if (sortCriticalFirst) {
      const statusWeight = (humidity: number) => {
        const status = getStatusClassification(humidity);
        if (status === 'Danger') return 3;
        if (status === 'Warning') return 2;
        return 1;
      };

      result.sort((a, b) => {
        const weightA = statusWeight(a.humidity_pct);
        const weightB = statusWeight(b.humidity_pct);
        if (weightA !== weightB) {
          return weightB - weightA;
        }
        return new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime();
      });
    } else {
      result.sort((a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime());
    }

    return result;
  }, [readings, searchTerm, statusFilter, sortCriticalFirst]);

  // Handle Export CSV
  const handleExportCSV = () => {
    const csvData = generateCSV(filteredAndSortedReadings);
    const dateStr = new Date().toISOString().split('T')[0];
    downloadCSV(`grain_readings_export_${dateStr}.csv`, csvData);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden mb-8 transition-colors">

      {/* Controls Header */}
      <div className="p-4 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">

        {/* Title & Counter */}
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Warehouse Readings
            </h2>
            <span className="px-2.5 py-0.5 text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full">
              {filteredAndSortedReadings.length} of {readings.length}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time grain storage humidity and temperature log
          </p>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="flex flex-wrap items-center gap-2.5">

          {/* Search Input */}
          <div className="relative flex-1 sm:flex-initial min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search Warehouse ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
            />
          </div>

          {/* Status Filter Dropdown */}
          <div className="flex items-center space-x-1 bg-slate-50 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400 ml-2 mr-1 hidden sm:inline" />
            {(['All', 'Safe', 'Warning', 'Danger', 'Invalid'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${statusFilter === status
                  ? 'bg-amber-500 text-white shadow-sm font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Sort Critical First Toggle */}
          <button
            onClick={() => setSortCriticalFirst(prev => !prev)}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${sortCriticalFirst
              ? 'bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
              : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800'
              }`}
            title="Toggle Sort Critical First"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>Critical First</span>
          </button>

          {/* CSV Export Button */}
          <button
            onClick={handleExportCSV}
            disabled={filteredAndSortedReadings.length === 0}
            className="flex items-center space-x-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

        </div>

      </div>

      {/* Error State Banner */}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-950/40 border-b border-red-200 dark:border-red-800 flex items-center justify-between text-xs text-red-700 dark:text-red-300">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={onRefresh}
            className="flex items-center space-x-1 px-2.5 py-1 bg-red-100 dark:bg-red-900/60 rounded-lg hover:bg-red-200 transition-colors"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Table Content / States */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">

          <thead className="bg-slate-50/80 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase font-semibold tracking-wider">
            <tr>
              <th className="py-3.5 px-4 sm:px-6">Warehouse ID</th>
              <th className="py-3.5 px-4 sm:px-6">Humidity (%)</th>
              <th className="py-3.5 px-4 sm:px-6">Temperature (°C)</th>
              <th className="py-3.5 px-4 sm:px-6">Status</th>
              <th className="py-3.5 px-4 sm:px-6">Health Score</th>
              <th className="py-3.5 px-4 sm:px-6">Recorded At</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">

            {/* Loading State */}
            {isLoading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-4 px-4 sm:px-6">
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-24"></div>
                  </td>
                  <td className="py-4 px-4 sm:px-6">
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-16"></div>
                  </td>
                  <td className="py-4 px-4 sm:px-6">
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-16"></div>
                  </td>
                  <td className="py-4 px-4 sm:px-6">
                    <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-full w-20"></div>
                  </td>
                  <td className="py-4 px-4 sm:px-6">
                    <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-28"></div>
                  </td>
                  <td className="py-4 px-4 sm:px-6">
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-32"></div>
                  </td>
                </tr>
              ))
            ) : filteredAndSortedReadings.length === 0 ? (

              /* Empty State */
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400 dark:text-slate-500">
                  <div className="flex flex-col items-center justify-center space-y-3">
                    <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl">
                      <Inbox className="w-8 h-8 text-slate-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        No Grain Readings Found
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {searchTerm || statusFilter !== 'All'
                          ? 'Try clearing your search query or filter selection.'
                          : 'Click "Add Reading" or run ESP32 simulation to generate readings.'}
                      </p>
                    </div>
                  </div>
                </td>
              </tr>

            ) : (

              /* Data Rows */
              filteredAndSortedReadings.map((reading) => {
                const status = getStatusClassification(reading.humidity_pct);

                return (
                  <tr
                    key={reading.reading_id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    {/* Warehouse ID */}
                    <td className="py-3.5 px-4 sm:px-6 font-bold text-slate-900 dark:text-white">
                      <div className="flex items-center space-x-2">
                        <span>{reading.warehouse_id}</span>
                        {reading.alert_flag && (
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" title="Critical Alert Flag"></span>
                        )}
                      </div>
                    </td>

                    {/* Humidity */}
                    <td className="py-3.5 px-4 sm:px-6 font-semibold">
                      <span className={
                        reading.humidity_pct > 75 ? 'text-red-600 dark:text-red-400 font-extrabold' :
                          reading.humidity_pct >= 60 ? 'text-amber-600 dark:text-amber-400' :
                            'text-slate-800 dark:text-slate-200'
                      }>
                        {reading.humidity_pct !== null
                          ? reading.humidity_pct.toFixed(1)
                          : "N/A"}
                      </span>
                    </td>

                    {/* Temperature */}
                    <td className="py-3.5 px-4 sm:px-6 text-slate-700 dark:text-slate-300 font-medium">
                      {reading.temperature_c !== null
                        ? reading.temperature_c.toFixed(1)
                        : "N/A"}
                    </td>

                    {/* Status Classification Badge */}
                    <td className="py-3.5 px-4 sm:px-6">
                      <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        status === 'Safe'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300/50'
                          : status === 'Warning'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300/50'
                            : status === 'Danger'
                              ? 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 border border-red-300/50 animate-pulse'
                              : 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700'
                        }`}>
                        {status === 'Safe' && <ShieldCheck className="w-3 h-3" />}
                        {status === 'Warning' && <AlertTriangle className="w-3 h-3" />}
                        {status === 'Danger' && <AlertOctagon className="w-3 h-3" />}
                        {status === 'Invalid' && <AlertCircle className="w-3 h-3 text-amber-500" />}
                        <span>{status === 'Invalid' ? 'Invalid (Out of Range)' : status}</span>
                      </span>
                    </td>

                    {/* Health Score */}
                    <td className="py-3.5 px-4 sm:px-6">
                      <div className="w-32">
                        <div className="flex justify-between items-center text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                          <span>{reading.health_score !== null
                            ? reading.health_score.toFixed(0)
                            : "N/A"}/100</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${reading.health_score >= 80 ? 'bg-emerald-500' :
                              reading.health_score >= 50 ? 'bg-amber-500' :
                                'bg-red-500'
                              }`}
                            style={{ width: `${Math.max(5, Math.min(100, reading.health_score))}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>

                    {/* Recorded At */}
                    <td className="py-3.5 px-4 sm:px-6 text-slate-500 dark:text-slate-400">
                      {new Date(reading.recorded_at).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </td>
                  </tr>
                );
              })
            )}

          </tbody>
        </table>
      </div>

      {/* Table Footer */}
      <div className="px-6 py-3 bg-slate-50/50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 flex justify-between items-center">
        <span>Status Thresholds: Safe (&lt;60%) | Warning (60-75%) | Danger (&gt;75%)</span>
        <span>Auto Health Score: 100 - (Humidity - 60) * 2</span>
      </div>

    </div>
  );
};
