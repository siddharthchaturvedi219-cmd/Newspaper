import React from 'react';
import { Newspaper, RefreshCw, Sparkles, Flame, Calendar, Clock, CheckCircle2 } from 'lucide-react';

interface HeaderProps {
  lastUpdated: string | null;
  isLoading: boolean;
  onRefresh: () => void;
  streakCount: number;
  todayIso: string;
  readCountToday: number;
  totalPapersCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  lastUpdated,
  isLoading,
  onRefresh,
  streakCount,
  readCountToday,
  totalPapersCount
}) => {
  const dayNameFormatted = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const currentDateFormatted = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const formattedLastUpdated = lastUpdated
    ? new Date(lastUpdated).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    : 'Just now';

  return (
    <header className="border-b border-white/5 bg-[#050505]/90 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Brand & Morning Greeting */}
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-black font-bold shadow-lg shadow-amber-500/10 shrink-0">
              <Newspaper className="w-5 h-5 text-black" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
                  Morning Reader
                </h1>
                <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded">
                  DAILY
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-2 flex-wrap">
                <span className="flex items-center gap-1 text-zinc-300 font-medium">
                  <Calendar className="w-3 h-3 text-amber-500" />
                  {dayNameFormatted}, {currentDateFormatted}
                </span>
                <span className="text-zinc-700">•</span>
                <span className="text-zinc-500 text-xs flex items-center gap-1 font-mono">
                  <Clock className="w-3 h-3 text-zinc-600" />
                  Updated {formattedLastUpdated}
                </span>
              </p>
            </div>
          </div>

          {/* Right Action Bar */}
          <div className="flex items-center gap-3 self-end md:self-auto">
            {/* Refresh Button */}
            <button
              onClick={onRefresh}
              disabled={isLoading}
              title="Fetch fresh editions from CareersWave"
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-zinc-200 border border-white/10 text-xs font-medium transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-amber-400' : 'text-zinc-400'}`} />
              <span>{isLoading ? 'Checking...' : 'Refresh'}</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
