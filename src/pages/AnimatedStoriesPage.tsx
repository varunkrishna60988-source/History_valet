import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Film, ShieldAlert } from 'lucide-react';
import { getAnimationsCatalog } from '../api/client';
import { DocumentaryPlayer } from '../components/DocumentaryPlayer';
import type { AnimationMetadata } from '../types/history';

export const AnimatedStoriesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [animations, setAnimations] = useState<AnimationMetadata[]>([]);
  const [loading, setLoading] = useState(true);

  const requestedId = searchParams.get('topic');

  useEffect(() => {
    getAnimationsCatalog()
      .then(setAnimations)
      .finally(() => setLoading(false));
  }, []);

  const activeAnim =
    animations.find((a) => a.id === requestedId) ?? animations[0] ?? null;

  const selectAnim = (id: AnimationMetadata['id']) => {
    setSearchParams({ topic: id }, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 animate-fade-up">
      <div className="border-b border-[#C9A24D]/20 pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono-archival uppercase tracking-[0.2em] text-[#C9A24D]">
            <Film className="w-4 h-4" />
            <span>Documentary Visual Reconstructions</span>
          </div>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#F3EFE6] mt-2">
            Animated Historical Explainers
          </h1>
          <p className="mt-3 text-base text-[#B8B2A6] max-w-2xl">
            Interactive timeline-driven reconstructions featuring cartographic overlays,
            engineering cross-sections, voice-over narration, synchronized subtitles, and ambient
            documentary scoring.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg bg-[#0D1424] border border-[#C9A24D]/30 px-3.5 py-2 text-xs text-[#DDB967] shrink-0">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>Visual Reconstructions · Not Original Historical Footage</span>
        </div>
      </div>

      {/* Topic Selector Tabs */}
      {!loading && animations.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          {animations.map((anim) => {
            const active = activeAnim?.id === anim.id;
            return (
              <button
                key={anim.id}
                type="button"
                onClick={() => selectAnim(anim.id)}
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#131D31] border-[#C9A24D] shadow-lg'
                    : 'bg-[#0B111E] border-white/10 hover:border-[#C9A24D]/40'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono-archival text-[#C9A24D] mb-1">
                  <span>{anim.durationLabel}</span>
                  <span>{anim.chapters.length} CHAPTERS</span>
                </div>
                <div className="font-serif-display text-lg font-semibold text-[#F3EFE6] line-clamp-2">
                  {anim.title}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Active Theatre Player */}
      {loading || !activeAnim ? (
        <div className="h-[540px] rounded-xl bg-[#0D1424] animate-pulse border border-white/10" />
      ) : (
        <div className="space-y-8">
          <DocumentaryPlayer animation={activeAnim} />

          <div className="rounded-xl border border-[#C9A24D]/20 bg-[#0B111E] p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="text-xs font-mono-archival uppercase tracking-widest text-[#C9A24D]">
                Companion Archival Dossier
              </div>
              <h2 className="font-serif-display text-2xl font-bold text-[#F3EFE6]">
                {activeAnim.subtitle}
              </h2>
              <p className="text-sm text-[#B8B2A6] leading-relaxed">{activeAnim.summary}</p>
            </div>
            <Link
              to={`/article/${activeAnim.articleSlug}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#C9A24D] hover:bg-[#DDB967] text-[#07090E] font-semibold text-sm transition-colors shrink-0"
            >
              <BookOpen className="w-4 h-4" />
              <span>Read Full Article</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
