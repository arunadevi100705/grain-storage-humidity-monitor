import { useEffect, useState, useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ReferenceLine,
} from "recharts";
import {
  Droplets,
  Thermometer,
  AlertTriangle,
  RefreshCw,
  Activity,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { supabase, fetchReadings } from "../lib/supabase";
import { isValidHumidity } from "../utils/calculations";

export function Charts() {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLiveSupabase, setIsLiveSupabase] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState("ALL");

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Direct query from Supabase table grain_readings ordered by recorded_at
      const { data, error: sbError } = await supabase
        .from("grain_readings")
        .select("*")
        .order("recorded_at", { ascending: true });

      if (sbError) {
        console.warn("Supabase fetch error, using fallback reader:", sbError);
        const fallback = await fetchReadings();
        setReadings(fallback.data.sort((a, b) => new Date(a.recorded_at) - new Date(b.recorded_at)));
        setIsLiveSupabase(fallback.isRealSupabase);
        if (fallback.error) {
          setError(fallback.error);
        }
      } else if (data && data.length > 0) {
        const parsed = data.map((item) => ({
          ...item,
          humidity_pct: item.humidity_pct === null ? null : Number(item.humidity_pct),
          temperature_c: item.temperature_c === null ? 0 : Number(item.temperature_c),
          alert_flag: Boolean(item.alert_flag),
        }));
        setReadings(parsed);
        setIsLiveSupabase(true);
      } else {
        const fallback = await fetchReadings();
        setReadings(fallback.data.sort((a, b) => new Date(a.recorded_at) - new Date(b.recorded_at)));
        setIsLiveSupabase(fallback.isRealSupabase);
      }
    } catch (err) {
      console.error("Error fetching grain readings:", err);
      setError(err?.message || "Failed to fetch data from Supabase table grain_readings");
      const fallback = await fetchReadings();
      setReadings(fallback.data.sort((a, b) => new Date(a.recorded_at) - new Date(b.recorded_at)));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // List of unique warehouses for filtering
  const warehouses = useMemo(() => {
    const set = new Set(readings.map((r) => r.warehouse_id).filter(Boolean));
    return ["ALL", ...Array.from(set)];
  }, [readings]);

  // Filter out invalid humidity readings (0% <= humidity_pct <= 100%) for chart plotting
  const validReadings = useMemo(() => {
    let result = readings.filter((r) => isValidHumidity(r.humidity_pct));
    if (selectedWarehouse !== "ALL") {
      result = result.filter((r) => r.warehouse_id === selectedWarehouse);
    }
    return result;
  }, [readings, selectedWarehouse]);

  // Prepared chronological data for line charts (only valid readings)
  const chronologicalData = useMemo(() => {
    return validReadings.map((item) => {
      const dateObj = new Date(item.recorded_at);
      const formattedTime = isNaN(dateObj.getTime())
        ? item.recorded_at
        : dateObj.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const formattedDate = isNaN(dateObj.getTime())
        ? ""
        : dateObj.toLocaleDateString([], { month: "short", day: "numeric" });

      return {
        ...item,
        formattedTime,
        formattedDate,
        fullLabel: `${formattedDate} ${formattedTime}`.trim(),
      };
    });
  }, [validReadings]);

  // Prepared aggregated alert frequency data per warehouse for Bar Chart (using valid readings only)
  const alertFrequencyData = useMemo(() => {
    const map = {};

    validReadings.forEach((r) => {
      const wh = r.warehouse_id || "Unknown";
      if (!map[wh]) {
        map[wh] = {
          warehouse_id: wh,
          total_readings: 0,
          alerts_count: 0,
          normal_count: 0,
        };
      }
      map[wh].total_readings += 1;
      const isDanger = r.alert_flag || r.humidity_pct > 75;
      if (isDanger) {
        map[wh].alerts_count += 1;
      } else {
        map[wh].normal_count += 1;
      }
    });

    return Object.values(map);
  }, [validReadings]);

  // Summary metrics calculated from valid readings only
  const summaryStats = useMemo(() => {
    if (validReadings.length === 0) {
      return { avgHumidity: 0, avgTemp: 0, alertCount: 0, totalCount: 0, hasValid: false };
    }
    const totalCount = validReadings.length;
    const sumHum = validReadings.reduce((acc, r) => acc + (r.humidity_pct || 0), 0);
    const sumTemp = validReadings.reduce((acc, r) => acc + (r.temperature_c || 0), 0);
    const alertCount = validReadings.filter((r) => r.alert_flag || r.humidity_pct > 75).length;

    return {
      avgHumidity: (sumHum / totalCount).toFixed(1),
      avgTemp: (sumTemp / totalCount).toFixed(1),
      alertCount,
      totalCount,
      hasValid: true,
    };
  }, [validReadings]);

  // Custom Tooltip Component
  const CustomTooltip = ({ active, payload, label, unit }) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      return (
        <div className="bg-slate-900/95 text-slate-100 p-3 rounded-xl border border-slate-700 shadow-xl text-xs backdrop-blur-md">
          <p className="font-semibold text-slate-300 mb-1">
            {dataPoint.fullLabel || label} {dataPoint.warehouse_id ? `(${dataPoint.warehouse_id})` : ""}
          </p>
          {payload.map((entry, index) => (
            <div key={`item-${index}`} className="flex items-center gap-2 my-0.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-slate-400 capitalize">{entry.name}:</span>
              <span className="font-bold text-white">
                {entry.value}
                {unit ? ` ${unit}` : ""}
              </span>
            </div>
          ))}
          {dataPoint.humidity_pct !== undefined && (
            <div className="mt-1.5 pt-1.5 border-t border-slate-800 flex items-center gap-1">
              {dataPoint.humidity_pct > 75 || dataPoint.alert_flag ? (
                <span className="inline-flex items-center gap-1 text-red-400 font-semibold text-[11px]">
                  <AlertCircle className="w-3.5 h-3.5" /> Danger Alert (&gt;75%)
                </span>
              ) : dataPoint.humidity_pct >= 60 ? (
                <span className="inline-flex items-center gap-1 text-amber-400 font-semibold text-[11px]">
                  <AlertTriangle className="w-3.5 h-3.5" /> Warning (60-75%)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-400 font-medium text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Safe (&lt;60%)
                </span>
              )}
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full space-y-6">
      {/* Header Bar with Control Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Grain Storage Real-Time Analytics
              </h2>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                  isLiveSupabase
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"
                    : "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800"
                }`}
              >
                {isLiveSupabase ? "Supabase Live Table" : "Local Sync / Fallback"}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Fetched from <code className="font-mono text-indigo-600 dark:text-indigo-400">grain_readings</code> table (Valid 0–100% data plotted)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Warehouse Filter */}
          <div className="flex items-center gap-2 text-xs">
            <label className="text-slate-500 dark:text-slate-400 font-medium">Warehouse:</label>
            <select
              value={selectedWarehouse}
              onChange={(e) => setSelectedWarehouse(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg px-3 py-1.5 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {warehouses.map((wh) => (
                <option key={wh} value={wh}>
                  {wh === "ALL" ? "All Warehouses" : wh}
                </option>
              ))}
            </select>
          </div>

          {/* Refresh Button */}
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg shadow-sm transition-colors duration-150"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Error Notice if any */}
      {error && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-amber-800 dark:text-amber-300 text-xs flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={fetchData}
            className="underline font-semibold hover:text-amber-900 dark:hover:text-amber-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* Analytics Grid: 3 Responsive Recharts Components */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* CHART 1: Humidity Trend Line Chart (using valid humidity_pct) */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between transition-all duration-200 hover:shadow-md">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Humidity Trend
                  </h3>
                  <p className="text-[11px] text-slate-400">Valid humidity_pct (0–100%)</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-sky-600 dark:text-sky-400">
                  Avg: {summaryStats.avgHumidity}%
                </span>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4">
              Safe limit: &lt;60% | Warning: 60–75% | Danger: &gt;75%
            </p>
          </div>

          <div className="h-64 w-full">
            {loading ? (
              <div className="w-full h-full flex items-center justify-center bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                <RefreshCw className="w-6 h-6 text-sky-500 animate-spin" />
              </div>
            ) : !summaryStats.hasValid ? (
              <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 text-center">
                <AlertCircle className="w-8 h-8 text-amber-500 mb-2" />
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  No valid sensor readings available
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Out-of-range sensor readings (e.g. &gt;100%) are excluded
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chronologicalData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis
                    dataKey="formattedTime"
                    tick={{ fontSize: 10, fill: "#94a3b8" }}
                    stroke="#94a3b8"
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 10, fill: "#94a3b8" }}
                    stroke="#94a3b8"
                    unit="%"
                  />
                  <Tooltip content={<CustomTooltip unit="%" />} />
                  <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
                  <ReferenceLine
                    y={60}
                    stroke="#f59e0b"
                    strokeDasharray="3 3"
                    label={{ value: "60% Warn", fill: "#f59e0b", fontSize: 10 }}
                  />
                  <ReferenceLine
                    y={75}
                    stroke="#ef4444"
                    strokeDasharray="3 3"
                    label={{ value: "75% Danger", fill: "#ef4444", fontSize: 10 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="humidity_pct"
                    name="Humidity (%)"
                    stroke="#0284c7"
                    strokeWidth={2.5}
                    dot={{ fill: "#0284c7", r: 4 }}
                    activeDot={{ r: 7, stroke: "#38bdf8", strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* CHART 2: Temperature Trend Line Chart (using temperature_c) */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between transition-all duration-200 hover:shadow-md">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
                  <Thermometer className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Temperature Trend
                  </h3>
                  <p className="text-[11px] text-slate-400">Using temperature_c (°C)</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                  Avg: {summaryStats.avgTemp}°C
                </span>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4">
              Monitored operational thermal boundary (0°C - 60°C)
            </p>
          </div>

          <div className="h-64 w-full">
            {loading ? (
              <div className="w-full h-full flex items-center justify-center bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                <RefreshCw className="w-6 h-6 text-amber-500 animate-spin" />
              </div>
            ) : !summaryStats.hasValid ? (
              <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 text-center">
                <AlertCircle className="w-8 h-8 text-amber-500 mb-2" />
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  No valid sensor readings available
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chronologicalData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis
                    dataKey="formattedTime"
                    tick={{ fontSize: 10, fill: "#94a3b8" }}
                    stroke="#94a3b8"
                  />
                  <YAxis
                    domain={[0, 60]}
                    tick={{ fontSize: 10, fill: "#94a3b8" }}
                    stroke="#94a3b8"
                    unit="°C"
                  />
                  <Tooltip content={<CustomTooltip unit="°C" />} />
                  <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
                  <ReferenceLine
                    y={30}
                    stroke="#f59e0b"
                    strokeDasharray="3 3"
                    label={{ value: "30°C High", fill: "#f59e0b", fontSize: 10 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="temperature_c"
                    name="Temperature (°C)"
                    stroke="#d97706"
                    strokeWidth={2.5}
                    dot={{ fill: "#d97706", r: 4 }}
                    activeDot={{ r: 7, stroke: "#fbbf24", strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* CHART 3: Alert Frequency Bar Chart (using valid alert_flag) */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between transition-all duration-200 hover:shadow-md">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Alert Frequency
                  </h3>
                  <p className="text-[11px] text-slate-400">Valid alerts per Warehouse</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-red-600 dark:text-red-400">
                  Alerts: {summaryStats.alertCount} / {summaryStats.totalCount}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4">
              Comparison of valid alert readings (true) vs normal (false)
            </p>
          </div>

          <div className="h-64 w-full">
            {loading ? (
              <div className="w-full h-full flex items-center justify-center bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                <RefreshCw className="w-6 h-6 text-red-500 animate-spin" />
              </div>
            ) : !summaryStats.hasValid ? (
              <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 text-center">
                <AlertCircle className="w-8 h-8 text-amber-500 mb-2" />
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  No valid sensor readings available
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={alertFrequencyData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis
                    dataKey="warehouse_id"
                    tick={{ fontSize: 10, fill: "#94a3b8" }}
                    stroke="#94a3b8"
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 10, fill: "#94a3b8" }}
                    stroke="#94a3b8"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#334155",
                      borderRadius: "12px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
                  <Bar
                    dataKey="alerts_count"
                    name="Alerts (valid >75%)"
                    fill="#ef4444"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="normal_count"
                    name="Normal (valid ≤75%)"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default Charts;