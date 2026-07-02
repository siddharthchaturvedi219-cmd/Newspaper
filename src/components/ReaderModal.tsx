import React from 'react';
import { PaperEdition } from '../types';
import { X, ExternalLink, Download, CheckCircle2, Maximize2, ShieldAlert } from 'lucide-react';

interface ReaderModalProps {
  edition: PaperEdition | null;
  isOpen: boolean;
  onClose: () => void;
  isRead: boolean;
  onToggleRead: (paperSlug: string) => void;
}

export const ReaderModal: React.FC<ReaderModalProps> = ({
  edition,
  isOpen,
  onClose,
  isRead,
  onToggleRead
}) => {
  if (!isOpen || !edition) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-zinc-900 border border-white/10 rounded-3xl w-full max-w-6xl h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header Bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-zinc-950 border-b border-white/5 text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs uppercase tracking-wider ${edition.paperSlug === 'business-standard' ? 'bg-amber-500 text-black' : 'bg-[#013366] text-white border border-white/10'}`}>
              {edition.paperSlug === 'business-standard' ? 'BS' : 'ET'}
            </div>
            <div>
              <h3 className="font-semibold text-sm sm:text-base leading-tight">
                {edition.paperName}
              </h3>
              <p className="text-xs text-zinc-400 font-mono">
                {edition.formattedDate || edition.rawDate} Edition
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mark as Read */}
            <button
              onClick={() => onToggleRead(edition.paperSlug)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                isRead 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                  : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 border border-white/10'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isRead ? 'Read' : 'Mark Read'}</span>
            </button>

            {/* Direct Open in Drive */}
            <a
              href={edition.driveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-xl bg-amber-500 text-black hover:bg-amber-400 font-bold text-xs flex items-center gap-1.5 uppercase tracking-wider transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Open Drive PDF</span>
            </a>

            {/* Direct Download */}
            <a
              href={edition.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              download
              title="Download PDF File"
              className="p-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-white/10 transition-all"
            >
              <Download className="w-4 h-4" />
            </a>

            {/* Close Modal */}
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all cursor-pointer ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Embedded PDF Iframe */}
        <div className="relative flex-1 bg-zinc-950 w-full h-full overflow-hidden">
          <iframe
            src={edition.previewUrl}
            title={`${edition.paperName} PDF Reader`}
            className="w-full h-full border-none"
            allow="autoplay"
          />

          {/* Fallback overlay helper if iframe is blocked by browser policies */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-zinc-900/95 border border-white/10 px-4 py-2 rounded-2xl text-xs text-zinc-300 shadow-2xl flex items-center gap-3 backdrop-blur-md">
            <span className="flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              Viewing via Google Drive preview. If preview doesn't load:
            </span>
            <a
              href={edition.driveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 font-semibold underline hover:text-amber-300"
            >
              Click here to open directly
            </a>
          </div>
        </div>

      </div>
    </div>
  );
};
