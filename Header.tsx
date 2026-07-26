import { 
  Wheat, 
  Sun, 
  Moon, 
  PlusCircle, 
  Cpu, 
  Database, 
  RefreshCw,
  ExternalLink
} from 'lucide-react';

interface HeaderProps {
  darkMode: boolean;
  setDarkMode: (val: boolean | ((prev: boolean) => boolean)) => void;
  onOpenAddModal: () => void;
  onOpenWokwiModal: () => void;
  onOpenSupabaseModal: () => void;
  onRefresh: () => void;
  isRealSupabase: boolean;
  isLoading: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  darkMode,
  setDarkMode,
  onOpenAddModal,
  onOpenWokwiModal,
  onOpenSupabaseModal,
  onRefresh,
  isRealSupabase,
  isLoading,
}) => {
  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand & Logo */}
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-amber-500 to-emerald-600 text-white shadow-lg shadow-amber-500/20 flex items-center justify-center">
            <Wheat className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                GrainGuard <span className="text-amber-600 dark:text-amber-400 font-extrabold">Monitor</span>
              </h1>
              <span className="px-2 py-0.5 text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300 rounded-full border border-amber-200 dark:border-amber-700/50">
                v1.0
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
              Warehouse Humidity & Temperature Monitoring Platform
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          
          {/* Supabase Live Button with Refresh Functionality */}
          <button
            onClick={() => {
              onRefresh();
              onOpenSupabaseModal();
            }}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all shadow-sm active:scale-95 ${
              isRealSupabase
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 hover:bg-emerald-100'
                : 'bg-indigo-50 text-indigo-700 border-indigo-300 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800 hover:bg-indigo-100'
            }`}
            title="Click to refresh Supabase live data & view database settings"
          >
            <Database className="w-3.5 h-3.5" />
            <span>{isRealSupabase ? 'Supabase Live' : 'Local Engine'}</span>
            <RefreshCw className={`w-3 h-3 ml-0.5 ${isLoading ? 'animate-spin text-emerald-600' : 'opacity-70'}`} />
            <span className={`w-2 h-2 rounded-full ${isRealSupabase ? 'bg-emerald-500 animate-ping' : 'bg-indigo-500'}`}></span>
          </button>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors disabled:opacity-50"
            title="Refresh Data from Supabase"
          >
            <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin text-amber-500' : ''}`} />
          </button>

          {/* ESP32 Wokwi Simulation Button */}
          <button
            onClick={() => {
              window.open('https://wokwi.com/projects/470623986376064001', '_blank');
              onOpenWokwiModal();
            }}
            className="flex items-center space-x-1.5 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all border border-slate-200 dark:border-slate-700 shadow-sm group"
            title="Launch Wokwi ESP32 Hardware Simulator in a new tab"
          >
            <Cpu className="w-4 h-4 text-emerald-500 group-hover:rotate-12 transition-transform" />
            <span className="hidden sm:inline">ESP32 Wokwi</span>
            <ExternalLink className="w-3 h-3 text-slate-400 opacity-80" />
          </button>

          {/* Dark Mode Toggle */}
          <button
            onClick={() => setDarkMode(prev => !prev)}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            aria-label="Toggle Dark Mode"
          >
            {darkMode ? (
              <Sun className="w-5 h-5 text-amber-400" />
            ) : (
              <Moon className="w-5 h-5 text-slate-600" />
            )}
          </button>

          {/* Add Reading Button */}
          <button
            onClick={onOpenAddModal}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-medium text-sm rounded-xl shadow-md shadow-amber-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Reading</span>
          </button>
        </div>

      </div>
    </header>
  );
};
