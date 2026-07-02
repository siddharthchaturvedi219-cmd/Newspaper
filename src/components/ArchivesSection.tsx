import React, { useState } from 'react';
import { PaperSummary, PaperEdition } from '../types';
import { Archive, Search, BookOpen, ExternalLink, Download, Calendar, Filter } from 'lucide-react';

interface ArchivesSectionProps {
  papers: {
    'business-standard': PaperSummary;
    'economic-times': PaperSummary;
  };
  onOpenModal: (edition: PaperEdition) => void;
  onToggleRead: (paperSlug: string) => void;
}

export const ArchivesSection: React.FC<ArchivesSectionProps> = ({
  papers,
  onOpenModal,
  onToggleRead
}) => {
  const [activeTab, setActiveTab] = useState<'business-standard' | 'economic-times'>('business-standard');
  const [searchTerm, setSearchTerm] = useState('');
  const [visibleCount, setVisibleCount] = useState(12);

  const currentSummary = papers[activeTab];
  const archives = currentSummary?.archives || [];

  const filteredArchives = archives.filter(item => {
    const searchLower = searchTerm.toLowerCase();
    return (
      item.formattedDate.toLowerCase().includes(searchLower) ||
      item.rawDate.toLowerCase().includes(searchLower) ||
      item.isoDate.includes(searchLower)
    );
  });

  const displayedEditions = filteredArchives.slice(0, visibleCount);

  return (
    <section className="bg-zinc-900/30 border border-white/5 rounded-3xl p-6 sm:p-8 shadow-xl">
      {/* Section Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-zinc-800 border border-white/10 text-amber-400">
            <Archive className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-white tracking-tight">
              Editions Archive
            </h3>
            <p className="text-xs text-zinc-400">
              Browse or search previous daily editions
            </p>
          </div>
        </div>

        {/* Paper Selector Tabs */}
        <div className="flex items-center p-1 bg-zinc-950 rounded-xl border border-white/10 self-start md:self-auto">
          <button
            onClick={() => { setActiveTab('business-standard'); setVisibleCount(12); }}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'business-standard'
                ? 'bg-amber-500 text-black shadow-md'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Business Standard ({papers['business-standard']?.archives.length || 0})
          </button>
          <button
            onClick={() => { setActiveTab('economic-times'); setVisibleCount(12); }}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'economic-times'
                ? 'bg-[#013366] text-white shadow-md border border-white/10'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Economic Times ({papers['economic-times']?.archives.length || 0})
          </button>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="relative mb-6">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search by date (e.g. 'Jul 1', '2026-06')..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500/50 transition-all"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-white"
          >
            Clear
          </button>
        )}
      </div>

      {/* Grid of Past Editions */}
      {displayedEditions.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {displayedEditions.map((item) => (
            <div
              key={item.id}
              className="bg-zinc-950/80 hover:bg-zinc-900 border border-white/10 hover:border-white/20 p-4 rounded-2xl transition-all flex flex-col justify-between gap-3 group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-zinc-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-zinc-500" />
                  {item.rawDate}
                </span>
                {item.isToday && (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    TODAY
                  </span>
                )}
              </div>

              <div className="font-light text-base text-white group-hover:text-amber-300 transition-colors tracking-tight">
                {item.formattedDate || item.rawDate}
              </div>

              <div className="flex items-center gap-1.5 pt-2 border-t border-white/5">
                <a
                  href={item.driveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-1.5 px-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium text-xs flex items-center justify-center gap-1 transition-all"
                >
                  <BookOpen className="w-3 h-3 text-amber-400" />
                  <span>Read</span>
                  <ExternalLink className="w-3 h-3 text-zinc-500" />
                </a>

                <button
                  onClick={() => onOpenModal(item)}
                  title="In-App Preview"
                  className="p-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-white/5 transition-all cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5 text-zinc-400" />
                </button>

                <a
                  href={item.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  title="Download PDF"
                  className="p-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-white/5 transition-all"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                </a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-12 text-center text-zinc-400 text-sm bg-zinc-950/40 rounded-2xl border border-white/5">
          No editions found matching "{searchTerm}". Try clearing search query.
        </div>
      )}

      {/* Show More Button */}
      {filteredArchives.length > visibleCount && (
        <div className="mt-6 text-center">
          <button
            onClick={() => setVisibleCount(prev => prev + 12)}
            className="px-6 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-white/10 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
          >
            Load More Archives ({filteredArchives.length - visibleCount} remaining)
          </button>
        </div>
      )}
    </section>
  );
};
