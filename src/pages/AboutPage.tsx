import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Database, Film, ShieldCheck, Sparkles } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 space-y-12 animate-fade-up">
      <div className="border-b border-[#C9A24D]/20 pb-8">
        <div className="text-xs font-mono-archival uppercase tracking-[0.2em] text-[#C9A24D]">
          Platform Charter & Methodology
        </div>
        <h1 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#F3EFE6] mt-2">
          About History Vault AI
        </h1>
        <p className="mt-4 text-base sm:text-lg text-[#B8B2A6] leading-relaxed max-w-3xl">
          History Vault AI is an interactive digital museum and documentary exploration platform
          built to make world history, maritime disasters, lost expeditions, and archaeological
          discoveries engaging, visual, and rigorously evidence-based.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-[#C9A24D]/25 bg-[#0B111E] p-6 space-y-3">
          <ShieldCheck className="w-6 h-6 text-[#C9A24D]" />
          <h2 className="font-serif-display text-2xl font-bold text-[#F3EFE6]">
            Fact vs. Theory Editorial Standard
          </h2>
          <p className="text-sm text-[#B8B2A6] leading-relaxed">
            Every dossier separates confirmed historical and archaeological records from scientific
            hypotheses, oral/literary traditions, and unproven myths. We never present legends—such
            as Atlantis or Bermuda Triangle supernatural claims—as established scientific truth.
          </p>
        </div>

        <div className="rounded-xl border border-[#C9A24D]/25 bg-[#0B111E] p-6 space-y-3">
          <Film className="w-6 h-6 text-[#C9A24D]" />
          <h2 className="font-serif-display text-2xl font-bold text-[#F3EFE6]">
            Transparent Visual Reconstructions
          </h2>
          <p className="text-sm text-[#B8B2A6] leading-relaxed">
            Selected priority topics include interactive animated documentary reconstructions
            combining historical maps, engineering cross-sections, synchronized subtitles, voice-over
            narration, and ambient scores—always clearly labeled as reconstructions, never fake footage.
          </p>
        </div>

        <div className="rounded-xl border border-[#C9A24D]/25 bg-[#0B111E] p-6 space-y-3">
          <Sparkles className="w-6 h-6 text-[#C9A24D]" />
          <h2 className="font-serif-display text-2xl font-bold text-[#F3EFE6]">
            Grounded Ask History AI
          </h2>
          <p className="text-sm text-[#B8B2A6] leading-relaxed">
            Our conversational research assistant answers questions using the platform’s curated
            SQLite archival database and optional server-side LLM grounding, returning explicit
            citations and honestly flagging what historians still do not know.
          </p>
        </div>

        <div className="rounded-xl border border-[#C9A24D]/25 bg-[#0B111E] p-6 space-y-3">
          <Database className="w-6 h-6 text-[#C9A24D]" />
          <h2 className="font-serif-display text-2xl font-bold text-[#F3EFE6]">
            Scalable Relational Archive
          </h2>
          <p className="text-sm text-[#B8B2A6] leading-relaxed">
            All 28 launch dossiers, references, category taxonomies, and conversation histories are
            persisted in a structured SQLite backend with full-text search and extensible CMS APIs.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-[#0D1424] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Compass className="w-6 h-6 text-[#C9A24D] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-serif-display text-xl font-bold text-[#F3EFE6]">
              Ready to Begin Exploring?
            </h3>
            <p className="text-sm text-[#B8B2A6] mt-1">
              Dive into the full 28-story archive or ask our research assistant a question.
            </p>
          </div>
        </div>
        <div className="flex gap-3 shrink-0">
          <Link
            to="/explore"
            className="px-4 py-2.5 rounded-lg bg-[#C9A24D] text-[#07090E] text-xs font-semibold"
          >
            Explore Archive
          </Link>
          <Link
            to="/ask-ai"
            className="px-4 py-2.5 rounded-lg bg-[#131D31] border border-[#C9A24D]/40 text-[#F3EFE6] text-xs font-semibold"
          >
            Ask History AI
          </Link>
        </div>
      </div>
    </div>
  );
};
