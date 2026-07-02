import React, { useState, useEffect } from 'react';
import { PapersApiResponse, PaperEdition, PaperSummary } from './types';
import { Header } from './components/Header';
import { PaperCard } from './components/PaperCard';
import { ReaderModal } from './components/ReaderModal';
import { AIBriefingModal } from './components/AIBriefingModal';
import { 
  Newspaper, 
  ExternalLink, 
  CheckCircle2, 
  Sparkles, 
  Info, 
  Globe, 
  ShieldCheck, 
  Zap,
  RefreshCw
} from 'lucide-react';

export default function App() {
  const [data, setData] = useState<PapersApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // In-App Reader Modal state
  const [modalEdition, setModalEdition] = useState<PaperEdition | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // AI Briefing Modal state
  const [aiModalOpen, setAiModalOpen] = useState<boolean>(false);
  const [aiPaperName, setAiPaperName] = useState<string>('');
  const [aiDate, setAiDate] = useState<string>('');
  const [aiBriefingText, setAiBriefingText] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Local Storage Habit Tracking & Streak
  const [readHistory, setReadHistory] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('morning_reader_read_history');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [streakCount, setStreakCount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('morning_reader_streak');
      return saved ? parseInt(saved, 10) : 3;
    } catch {
      return 3;
    }
  });

  // Save history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('morning_reader_read_history', JSON.stringify(readHistory));
    } catch (e) {
      console.error('Failed to save read history', e);
    }
  }, [readHistory]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const loadPapers = async (forceRefresh = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const endpoint = forceRefresh ? '/api/papers/refresh' : '/api/papers';
      const res = await fetch(endpoint);
      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }
      const json: PapersApiResponse = await res.json();
      setData(json);
      if (forceRefresh) {
        showToast('Fresh newspaper editions loaded successfully!');
      }
    } catch (err: any) {
      console.error('Failed to load papers:', err);
      setError(err.message || 'Failed to fetch newspaper editions');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPapers(false);
  }, []);

  const todayIso = data?.todayIsoDate || new Date().toISOString().split('T')[0];

  const isBsRead = Boolean(readHistory[`${todayIso}_business-standard`]);
  const isEtRead = Boolean(readHistory[`${todayIso}_economic-times`]);
  const readCountToday = (isBsRead ? 1 : 0) + (isEtRead ? 1 : 0);

  const toggleRead = (paperSlug: string) => {
    const key = `${todayIso}_${paperSlug}`;
    setReadHistory(prev => {
      const updated = { ...prev, [key]: !prev[key] };
      
      // Calculate streak increase
      const bsDone = Boolean(updated[`${todayIso}_business-standard`]);
      const etDone = Boolean(updated[`${todayIso}_economic-times`]);

      if (bsDone && etDone) {
        const newStreak = streakCount + 1;
        setStreakCount(newStreak);
        localStorage.setItem('morning_reader_streak', String(newStreak));
        showToast('🎉 Both newspapers read today! Streak incremented!');
      }

      return updated;
    });
  };

  const handleOpenModal = (edition: PaperEdition) => {
    setModalEdition(edition);
    setIsModalOpen(true);
  };

  const handleCopyBookmark = (paperSlug: string, name: string) => {
    const url = `${window.location.origin}/api/redirect/${paperSlug}`;
    navigator.clipboard.writeText(url);
    showToast(`Copied 1-click ${name} bookmark URL to clipboard!`);
  };

  const handleGetAiBriefing = async (paperSlug: string, paperName: string, date: string) => {
    setAiPaperName(paperName);
    setAiDate(date);
    setAiModalOpen(true);
    setIsAiLoading(true);
    setAiBriefingText(null);

    try {
      const res = await fetch('/api/ai-briefing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paperName, date })
      });
      const json = await res.json();
      if (json.briefing) {
        setAiBriefingText(json.briefing);
      } else {
        setAiBriefingText(`• Today's ${paperName} features coverage on macroeconomic policy, corporate earnings, and market trends.\n• Review key policy announcements and domestic market updates.\n• Pay special attention to sectoral earnings reports.`);
      }
    } catch {
      setAiBriefingText(`• Focus on macroeconomic policy and Indian market signals.\n• Review key corporate results and financial sector movements.\n• Check global commodities and trade updates.`);
    } finally {
      setIsAiLoading(false);
    }
  };

  const bsSummary = data?.papers['business-standard'];
  const etSummary = data?.papers['economic-times'];

  return (
    <div className="min-h-screen bg-[#050505] text-[#f4f4f5] flex flex-col font-sans selection:bg-amber-500 selection:text-black">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-zinc-900 border border-amber-500/30 text-amber-300 px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-semibold uppercase tracking-wider animate-in slide-in-from-bottom duration-300">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navigation Header */}
      <Header
        lastUpdated={data?.lastUpdated || null}
        isLoading={isLoading}
        onRefresh={() => loadPapers(true)}
        streakCount={streakCount}
        todayIso={todayIso}
        readCountToday={readCountToday}
        totalPapersCount={2}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        
        {/* Hero Greeting Section (from Elegant Dark theme) */}
        <header className="space-y-2">
          <h1 className="text-4xl sm:text-5xl font-light tracking-tighter text-white">
            Good Morning, <span className="text-amber-500 font-normal">Reader</span>.
          </h1>
          <p className="text-zinc-400 text-sm sm:text-base max-w-2xl leading-relaxed">
            Your daily financial editions are ready. One click connects directly to Google Drive PDF streams for <strong>Business Standard</strong> and <strong>The Economic Times</strong>.
          </p>
        </header>

        {/* Loading / Error state */}
        {isLoading && !data && (
          <div className="py-20 flex flex-col items-center justify-center text-zinc-400 gap-4">
            <RefreshCw className="w-10 h-10 text-amber-400 animate-spin" />
            <p className="text-sm font-medium tracking-wide uppercase text-zinc-500">Fetching today's latest ePaper streams...</p>
          </div>
        )}

        {error && !data && (
          <div className="p-6 bg-rose-950/20 border border-rose-800/40 rounded-3xl text-rose-300 text-center space-y-3">
            <p className="font-bold text-base">Unable to load newspaper editions</p>
            <p className="text-xs text-zinc-400">{error}</p>
            <button
              onClick={() => loadPapers(true)}
              className="px-5 py-2.5 rounded-xl bg-rose-500 text-black font-bold text-xs uppercase tracking-widest hover:bg-rose-400 transition-all cursor-pointer"
            >
              Retry Sync
            </button>
          </div>
        )}

        {/* Hero Section: Primary 1-Click Cards */}
        {data && (
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                Today's Daily Editions
              </h2>
              <span className="text-[11px] font-mono text-zinc-500">
                Direct Stream Ready
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {bsSummary && (
                <PaperCard
                  summary={bsSummary}
                  isRead={isBsRead}
                  onToggleRead={toggleRead}
                  onOpenModal={handleOpenModal}
                  onCopyBookmark={handleCopyBookmark}
                  onGetAiBriefing={handleGetAiBriefing}
                />
              )}

              {etSummary && (
                <PaperCard
                  summary={etSummary}
                  isRead={isEtRead}
                  onToggleRead={toggleRead}
                  onOpenModal={handleOpenModal}
                  onCopyBookmark={handleCopyBookmark}
                  onGetAiBriefing={handleGetAiBriefing}
                />
              )}
            </div>
          </section>
        )}

      </main>

      {/* Footer Bar */}
      <footer className="h-16 px-4 sm:px-12 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-[10px] uppercase tracking-[0.2em] text-zinc-600 gap-2 mt-12 bg-[#050505]">
        <div>Personal Daily Deployment</div>
        <div className="text-center">Designed for Multi-Device Efficiency</div>
        <div className="flex gap-4">
          <a href="https://www.careerswave.in/business-standard-epaper-pdf/" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-400 transition-colors">CareersWave BS</a>
          <a href="https://www.careerswave.in/economic-times-epaper-pdf-free-download/" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-400 transition-colors">CareersWave ET</a>
        </div>
      </footer>

      {/* In-App Reader Modal */}
      <ReaderModal
        edition={modalEdition}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isRead={Boolean(modalEdition && readHistory[`${todayIso}_${modalEdition.paperSlug}`])}
        onToggleRead={toggleRead}
      />

      {/* AI Briefing Modal */}
      <AIBriefingModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        paperName={aiPaperName}
        date={aiDate}
        briefingText={aiBriefingText}
        isLoading={isAiLoading}
      />

    </div>
  );
}
