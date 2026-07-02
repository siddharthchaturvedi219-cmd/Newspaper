import React, { useState } from 'react';
import { Bookmark, Copy, Check, Smartphone, ExternalLink, Zap, Compass } from 'lucide-react';

interface QuickBookmarkSectionProps {
  appUrl: string;
}

export const QuickBookmarkSection: React.FC<QuickBookmarkSectionProps> = ({ appUrl }) => {
  const [copiedBs, setCopiedBs] = useState(false);
  const [copiedEt, setCopiedEt] = useState(false);

  const bsRedirectUrl = `${window.location.origin}/api/redirect/business-standard`;
  const etRedirectUrl = `${window.location.origin}/api/redirect/economic-times`;

  const copyToClipboard = (url: string, type: 'bs' | 'et') => {
    navigator.clipboard.writeText(url);
    if (type === 'bs') {
      setCopiedBs(true);
      setTimeout(() => setCopiedBs(false), 2500);
    } else {
      setCopiedEt(true);
      setTimeout(() => setCopiedEt(false), 2500);
    }
  };

  return (
    <section className="bg-zinc-900/30 border border-white/5 rounded-3xl p-6 shadow-xl">
      <div className="flex items-start justify-between gap-4 mb-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white tracking-tight flex items-center gap-2">
              1-Click Direct Bookmark Shortcuts
            </h3>
            <p className="text-xs text-zinc-400">
              Save these URLs as home screen or browser bookmarks. Opening them redirects directly to today's PDF.
            </p>
          </div>
        </div>

        <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-zinc-800 text-zinc-300 border border-white/10">
          ZERO-CLICK SHORTCUTS
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        {/* Business Standard Direct Link */}
        <div className="bg-zinc-950/80 p-5 rounded-2xl border border-white/10 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30">
                BS
              </span>
              <span className="text-sm font-medium text-zinc-200">Business Standard Direct Link</span>
            </div>
            <Smartphone className="w-4 h-4 text-zinc-500" />
          </div>

          <div className="bg-zinc-900 p-2.5 rounded-xl border border-white/5 font-mono text-xs text-zinc-300 truncate select-all">
            {bsRedirectUrl}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => copyToClipboard(bsRedirectUrl, 'bs')}
              className="flex-1 py-2.5 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              {copiedBs ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedBs ? 'Copied to Clipboard!' : 'Copy BS Bookmark Link'}</span>
            </button>

            <a
              href={bsRedirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Test direct redirect"
              className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-white/10 transition-all"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Economic Times Direct Link */}
        <div className="bg-zinc-950/80 p-5 rounded-2xl border border-white/10 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-400 border border-blue-500/30">
                ET
              </span>
              <span className="text-sm font-medium text-zinc-200">Economic Times Direct Link</span>
            </div>
            <Smartphone className="w-4 h-4 text-zinc-500" />
          </div>

          <div className="bg-zinc-900 p-2.5 rounded-xl border border-white/5 font-mono text-xs text-zinc-300 truncate select-all">
            {etRedirectUrl}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => copyToClipboard(etRedirectUrl, 'et')}
              className="flex-1 py-2.5 px-3 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/30 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              {copiedEt ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedEt ? 'Copied to Clipboard!' : 'Copy ET Bookmark Link'}</span>
            </button>

            <a
              href={etRedirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Test direct redirect"
              className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-white/10 transition-all"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
