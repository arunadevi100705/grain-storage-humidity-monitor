import React, { useState, useEffect } from 'react';
import { X, Database, Check, Copy, Server, FileText, AlertCircle } from 'lucide-react';
import { getStoredSupabaseConfig, initSupabase, clearSupabaseConfig, resetMockData } from '../lib/supabase';

interface SupabaseSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigUpdated: () => void;
}

const SQL_SCHEMA_SNIPPET = `-- Grain Storage Humidity Monitoring System
CREATE TABLE IF NOT EXISTS public.grain_readings (
    reading_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    warehouse_id VARCHAR(50) NOT NULL,
    humidity_pct NUMERIC(5,2) NOT NULL CHECK (humidity_pct >= 0 AND humidity_pct <= 100),
    temperature_c NUMERIC(5,2) NOT NULL CHECK (temperature_c >= 0 AND temperature_c <= 60),
    alert_flag BOOLEAN DEFAULT FALSE,
    health_score NUMERIC(5,2) NOT NULL,
    recorded_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.grain_readings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read" ON public.grain_readings FOR SELECT TO anon USING (true);
CREATE POLICY "Public Insert" ON public.grain_readings FOR INSERT TO anon WITH CHECK (true);`;

export const SupabaseSetupModal: React.FC<SupabaseSetupModalProps> = ({
  isOpen,
  onClose,
  onConfigUpdated,
}) => {
  const [url, setUrl] = useState('');
  const [key, setKey] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const current = getStoredSupabaseConfig();
      setUrl(current.url);
      setKey(current.key);
      setIsConnected(current.isConnected);
      setStatusMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!url || !key) {
      setStatusMessage('Please enter both Supabase Project URL and Anon API Key.');
      return;
    }

    const client = initSupabase(url.trim(), key.trim());
    if (client) {
      setIsConnected(true);
      setStatusMessage('Successfully connected to Supabase!');
      onConfigUpdated();
      setTimeout(() => onClose(), 1200);
    } else {
      setStatusMessage('Failed to initialize Supabase. Check URL format.');
    }
  };

  const handleSwitchToMock = () => {
    clearSupabaseConfig();
    resetMockData();
    setIsConnected(false);
    setUrl('');
    setKey('');
    setStatusMessage('Switched to Local Mock Engine with demo data.');
    onConfigUpdated();
  };

  const copySql = () => {
    navigator.clipboard.writeText(SQL_SCHEMA_SNIPPET);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-indigo-500 text-white shadow-md shadow-indigo-500/20">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Supabase Database Setup
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Connect your cloud Supabase database or use local mock engine
              </p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm">
          
          {statusMessage && (
            <div className={`p-3.5 rounded-xl border text-xs flex items-center space-x-2 ${
              isConnected
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                : 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800'
            }`}>
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Current Status Badge */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <Server className="w-4 h-4 text-indigo-500" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Active Engine:</span>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
              isConnected
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
                : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-300'
            }`}>
              {isConnected ? 'Supabase Live DB' : 'Local Mock Storage'}
            </span>
          </div>

          {/* Supabase URL */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              Supabase Project URL
            </label>
            <input
              type="text"
              placeholder="https://xyz.supabase.co"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          {/* Supabase Anon Key */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              Supabase Anon Key
            </label>
            <input
              type="password"
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          {/* SQL Schema Copy Box */}
          <div className="p-4 rounded-2xl bg-slate-950 text-slate-200 space-y-2 border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold flex items-center gap-1.5 text-amber-400">
                <FileText className="w-4 h-4" />
                1-Click Supabase Table SQL (`grain_readings`)
              </span>
              <button
                onClick={copySql}
                className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-amber-300 transition-colors"
              >
                {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSql ? 'Copied!' : 'Copy SQL'}</span>
              </button>
            </div>
            <pre className="text-[10px] text-slate-400 font-mono overflow-x-auto max-h-24 p-2 bg-slate-900 rounded-lg">
              {SQL_SCHEMA_SNIPPET}
            </pre>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex items-center justify-between">
          <button
            onClick={handleSwitchToMock}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Switch to Mock Engine
          </button>

          <div className="flex space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-500/20"
            >
              Connect & Save
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
