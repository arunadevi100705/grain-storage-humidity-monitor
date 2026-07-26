import React, { useState, useEffect } from 'react';
import { Cpu, Play, Pause, Send, ExternalLink } from 'lucide-react';
import type { NewReadingInput } from '../types/grain';
import { getStatusClassification } from '../utils/calculations';

interface Esp32SimulatorWidgetProps {
  onPushReading: (input: NewReadingInput) => Promise<any>;
}

export const Esp32SimulatorWidget: React.FC<Esp32SimulatorWidgetProps> = ({ onPushReading }) => {
  const [warehouseId, setWarehouseId] = useState('WH-ESP32-S1');
  const [humidityPct, setHumidityPct] = useState(78.5);
  const [temperatureC, setTemperatureC] = useState(33.0);
  const [isAutoSimulating, setIsAutoSimulating] = useState(false);
  const [lastPushedTime, setLastPushedTime] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const status = getStatusClassification(humidityPct);

  // Auto push telemetry every 6 seconds if active
  useEffect(() => {
    let interval: any = null;
    if (isAutoSimulating) {
      interval = setInterval(() => {
        // Random slight fluctuation
        const deltaH = (Math.random() - 0.45) * 3;
        const deltaT = (Math.random() - 0.45) * 1.5;

        const newH = Math.max(20, Math.min(95, Math.round((humidityPct + deltaH) * 10) / 10));
        const newT = Math.max(15, Math.min(45, Math.round((temperatureC + deltaT) * 10) / 10));

        setHumidityPct(newH);
        setTemperatureC(newT);

        onPushReading({
          warehouse_id: warehouseId,
          humidity_pct: newH,
          temperature_c: newT,
        });
        setLastPushedTime(new Date().toLocaleTimeString());
      }, 6000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAutoSimulating, humidityPct, temperatureC, warehouseId, onPushReading]);

  const handleManualPush = async () => {
    setIsSending(true);
    await onPushReading({
      warehouse_id: warehouseId,
      humidity_pct: humidityPct,
      temperature_c: temperatureC,
    });
    setLastPushedTime(new Date().toLocaleTimeString());
    setIsSending(false);
  };

  const applyPreset = (h: number, t: number, wh: string) => {
    setHumidityPct(h);
    setTemperatureC(t);
    setWarehouseId(wh);
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white rounded-3xl p-5 sm:p-6 shadow-xl border border-slate-800 mb-8 relative overflow-hidden">
      
      {/* Decorative Glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
        
        {/* Title & Status */}
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              Virtual ESP32 Microcontroller
            </span>
            {lastPushedTime && (
              <span className="text-xs text-slate-400">Last push: {lastPushedTime}</span>
            )}
          </div>
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Cpu className="w-5 h-5 text-emerald-400" />
            <span>Interactive Hardware Sensor Simulator</span>
          </h3>
          <p className="text-xs text-slate-400 max-w-xl">
            Simulate live DHT22 telemetry data stream directly into the grain storage monitor database.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-3">
          <a
            href="https://wokwi.com/projects/470623986376064001"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-all border border-slate-700 shadow-md"
            title="Launch Wokwi ESP32 Web Simulator in a new tab"
          >
            <Cpu className="w-4 h-4 text-emerald-400" />
            <span>Open Wokwi Simulation</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </a>

          <button
            onClick={() => setIsAutoSimulating(prev => !prev)}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl font-semibold text-xs transition-all shadow-md ${
              isAutoSimulating
                ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/20'
                : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/20'
            }`}
          >
            {isAutoSimulating ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isAutoSimulating ? 'Stop Auto Telemetry' : 'Start Auto Telemetry (6s)'}</span>
          </button>

          <button
            onClick={handleManualPush}
            disabled={isSending}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs transition-all shadow-md shadow-amber-500/20 disabled:opacity-50"
          >
            <Send className={`w-4 h-4 ${isSending ? 'animate-bounce' : ''}`} />
            <span>Push Sensor Payload</span>
          </button>
        </div>

      </div>

      {/* Control Sliders Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-6 pt-5 border-t border-slate-800">
        
        {/* Warehouse Selection */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Sensor Warehouse ID
          </label>
          <input
            type="text"
            value={warehouseId}
            onChange={(e) => setWarehouseId(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-emerald-400 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Humidity Slider */}
        <div>
          <div className="flex justify-between items-center text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            <span>Simulated Humidity</span>
            <span className={status === 'Danger' ? 'text-red-400' : status === 'Warning' ? 'text-amber-400' : 'text-emerald-400'}>
              {humidityPct.toFixed(1)}% ({status})
            </span>
          </div>
          <input
            type="range"
            min="10"
            max="95"
            step="0.5"
            value={humidityPct}
            onChange={(e) => setHumidityPct(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
        </div>

        {/* Temperature Slider */}
        <div>
          <div className="flex justify-between items-center text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            <span>Simulated Temperature</span>
            <span className="text-amber-400">{temperatureC.toFixed(1)}°C</span>
          </div>
          <input
            type="range"
            min="10"
            max="55"
            step="0.5"
            value={temperatureC}
            onChange={(e) => setTemperatureC(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
        </div>

      </div>

      {/* Quick Presets */}
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-slate-500 font-semibold text-[11px] uppercase">Quick Presets:</span>
        <button
          onClick={() => applyPreset(45.0, 21.0, 'WH-ALPHA-01')}
          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 font-medium transition-colors"
        >
          Optimal Storage (45% Hum)
        </button>
        <button
          onClick={() => applyPreset(68.0, 27.5, 'WH-BETA-02')}
          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-medium transition-colors"
        >
          Elevated Moisture (68% Hum)
        </button>
        <button
          onClick={() => applyPreset(84.5, 34.0, 'WH-DELTA-04')}
          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-red-300 font-medium transition-colors"
        >
          Critical Mold Danger (84.5% Hum)
        </button>
      </div>

    </div>
  );
};
