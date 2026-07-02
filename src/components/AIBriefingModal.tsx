import React from 'react';
import { Sparkles, X, Check, BookOpen, Newspaper } from 'lucide-react';

interface AIBriefingModalProps {
  isOpen: boolean;
  onClose: () => void;
  paperName: string;
  date: string;
  briefingText: string | null;
  isLoading: boolean;
}

export const AIBriefingModal: React.FC<AIBriefingModalProps> = ({
  isOpen,
  onClose,
  paperName,
  date,
  briefingText,
  isLoading
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-zinc-900 border border-white/10 rounded-3xl w-full max-w-lg p-6 shadow-2xl relative overflow-hidden">
        
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-radial from-amber-500/10 to-transparent rounded-full blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white tracking-tight">
                AI Morning Briefing
              </h3>
              <p className="text-xs text-zinc-400">
                {paperName} • {date}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="py-6 min-h-[160px] flex items-center justify-center">
          {isLoading ? (
            <div className="flex flex-col items-center gap-3 text-zinc-400 py-4">
              <Sparkles className="w-8 h-8 text-amber-400 animate-spin" />
              <p className="text-sm font-medium">Generating your morning focus points with Gemini AI...</p>
            </div>
          ) : briefingText ? (
            <div className="text-sm text-zinc-200 leading-relaxed whitespace-pre-line bg-zinc-950 p-4 rounded-2xl border border-white/5 font-sans w-full">
              {briefingText}
            </div>
          ) : (
            <div className="text-sm text-zinc-400 text-center">
              Unable to load briefing. Please try again.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-white/5 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-widest transition-all cursor-pointer shadow-lg shadow-amber-500/10"
          >
            Got It, Start Reading
          </button>
        </div>

      </div>
    </div>
  );
};
