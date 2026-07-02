import React from 'react';
import { PaperSummary, PaperEdition } from '../types';
import { 
  ExternalLink, 
  Download, 
  BookOpen, 
  CheckCircle, 
  Sparkles, 
  Share2, 
  Globe, 
  AlertCircle, 
  CalendarCheck,
  FileText
} from 'lucide-react';

interface PaperCardProps {
  summary: PaperSummary;
  isRead: boolean;
  onToggleRead: (paperSlug: string) => void;
  onOpenModal: (edition: PaperEdition) => void;
  onCopyBookmark: (paperSlug: string, name: string) => void;
  onGetAiBriefing: (paperSlug: string, paperName: string, date: string) => void;
}

export const PaperCard: React.FC<PaperCardProps> = ({
  summary,
  isRead,
  onToggleRead,
  onOpenModal,
  onCopyBookmark,
  onGetAiBriefing
}) => {
  const isBs = summary.paperSlug === 'business-standard';
  const edition = summary.latestEdition;

  const primaryBtnClass = isBs
    ? 'bg-amber-500 text-black hover:bg-amber-400 font-bold py-4 px-6 rounded-2xl text-sm sm:text-base uppercase tracking-widest shadow-lg shadow-amber-500/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 cursor-pointer'
    : 'bg-[#013366] text-white hover:bg-[#012852] font-bold py-4 px-6 rounded-2xl text-sm sm:text-base uppercase tracking-widest border border-white/10 shadow-lg shadow-[#013366]/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 cursor-pointer';

  return (
    <div className="group relative bg-zinc-900/50 border border-white/10 rounded-3xl p-6 sm:p-8 flex flex-col justify-between hover:bg-zinc-800/40 transition-all shadow-2xl overflow-hidden">
      {/* Subtle background gradient glow */}
      <div className={`absolute top-0 right-0 w-64 h-64 bg-radial ${isBs ? 'from-amber-500/5' : 'from-blue-500/5'} to-transparent rounded-full blur-3xl pointer-events-none`} />

      <div>
        {/* Top Header Row */}
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="space-y-3">
            <div className="h-11 px-4 bg-white/5 rounded-xl border border-white/5 flex items-center inline-flex">
              <span className={`text-lg sm:text-xl font-bold tracking-tighter ${isBs ? 'border-b-2 border-amber-500 text-white' : 'border-b-2 border-blue-400 text-white'}`}>
                {summary.paperName}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {edition ? (
                <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase tracking-wider rounded">
                  {edition.isToday ? "Updated Today" : "Latest Edition"}
                </span>
              ) : (
                <span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 text-[10px] font-bold uppercase tracking-wider rounded">
                  CareersWave Sync
                </span>
              )}
              <span className="text-zinc-500 text-xs">Direct ePaper Stream</span>
            </div>
          </div>

          <div className="w-12 h-12 border border-white/10 rounded-full flex items-center justify-center text-zinc-400 bg-white/5 shrink-0">
            <ExternalLink className="w-5 h-5 text-zinc-400" />
          </div>
        </div>

        {/* Date Display */}
        {edition ? (
          <div className="bg-white/5 border border-white/5 rounded-2xl p-4 mb-6">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-1">
              <span className="uppercase text-[10px] font-bold tracking-widest text-zinc-500">Edition Date</span>
              <span className="font-mono text-zinc-500 text-[11px]">Google Drive PDF</span>
            </div>
            <div className="text-lg sm:text-xl font-light text-white tracking-tight">
              {edition.formattedDate || edition.rawDate}
            </div>
          </div>
        ) : (
          <div className="bg-amber-500/10 rounded-2xl p-4 border border-amber-500/20 mb-6 flex items-center gap-3 text-amber-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
            <span>Connecting to CareersWave stream...</span>
          </div>
        )}
      </div>

      {/* Primary and Secondary Action Buttons */}
      <div className="space-y-3 mt-2">
        {/* BIG 1-CLICK PRIMARY READ BUTTON */}
        {edition ? (
          <a
            href={edition.driveUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              if (!isRead) onToggleRead(summary.paperSlug);
            }}
            className={primaryBtnClass}
          >
            <BookOpen className="w-5 h-5" />
            <span>Open {summary.paperName}</span>
          </a>
        ) : (
          <a
            href={summary.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-4 px-6 rounded-2xl font-bold text-sm bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center gap-2 uppercase tracking-widest border border-white/10 transition-all"
          >
            <Globe className="w-4 h-4 text-amber-400" />
            <span>Open CareersWave Page</span>
          </a>
        )}

        {/* SECONDARY ROW ACTIONS */}
        {edition && (
          <div className="flex justify-end text-xs">
            {/* Direct Download PDF Button */}
            <a
              href={edition.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="py-2.5 px-4 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 text-zinc-200 border border-white/10 font-medium flex items-center justify-center gap-1.5 transition-all w-full sm:w-auto"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Download PDF</span>
            </a>
          </div>
        )}

        {/* FOOTER BAR: Habit Mark Read */}
        <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs text-zinc-400">
          <button
            onClick={() => onToggleRead(summary.paperSlug)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              isRead 
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                : 'bg-zinc-800/60 text-zinc-400 hover:text-zinc-200 border border-white/5'
            }`}
          >
            <CheckCircle className={`w-3.5 h-3.5 ${isRead ? 'text-emerald-400' : 'text-zinc-500'}`} />
            <span>{isRead ? 'Read Today' : 'Mark Read'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
