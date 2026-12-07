import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Film,
  Flame,
  Landmark,
  Microscope,
  Ship,
  Sparkles,
} from 'lucide-react';
import { getAnimationsCatalog, getArticles } from '../api/client';
import { ArticleCard } from '../components/ArticleCard';
import type { AnimationMetadata, ArticleSummary } from '../types/history';

const QUICK_AI_PROMPTS = [
  'Why did Titanic sink?',
  'What caused the Bermuda Triangle disappearances?',
  'Was Kumari Kandam a real continent?',
  'Where is the Titanic wreck located?',
  'What happened to Flight MH370?',
  'How was Pompeii destroyed?',
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [animations, setAnimations] = useState<AnimationMetadata[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiInput, setAiInput] = useState('');

  useEffect(() => {
    Promise.all([getArticles({ sort: 'popular' }), getAnimationsCatalog()])
      .then(([arts, anims]) => {
        setArticles(arts);
        setAnimations(anims);
      })
      .finally(() => setLoading(false));
  }, []);

  const featured = articles.filter((a) => a.featured).slice(0, 6);
  const mostExplored = [...articles]
    .sort((a, b) => b.mostExploredScore - a.mostExploredScore)
    .slice(0, 4);
  const mysterious = articles.filter((a) => a.categorySlug === 'mysterious-events').slice(0, 3);
  const disasters = articles.filter((a) => a.categorySlug === 'famous-ships-disasters').slice(0, 3);
  const civilizations = articles.filter((a) => a.categorySlug === 'ancient-civilizations').slice(0, 3);
  const latestDiscoveries = articles
    .filter(
      (a) =>
        a.categorySlug === 'historical-discoveries' ||
        a.categorySlug === 'modern-history-discoveries'
    )
    .slice(0, 6);

  const handleQuickAiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = aiInput.trim();
    if (!q) {
      navigate('/ask-ai');
      return;
    }
    navigate(`/ask-ai?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="animate-fade-up">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#C9A24D]/20 bg-[#07090E]">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-22"
          style={{ backgroundImage: "url('/images/ancient-city-of-petra.jpg')" }}
        />
        <div className="absolute inset-0 bg-linear-to-b from-[#07090E]/80 via-[#07090E]/82 to-[#07090E]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#10192B]/90 border border-[#C9A24D]/35 text-[11px] font-mono-archival uppercase tracking-[0.2em] text-[#DDB967] mb-6">
              <Compass className="w-3.5 h-3.5" />
              <span>HISTORY VAULT AI · {articles.length || 28} VERIFIED DOSSIERS</span>
            </div>

            <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#F3EFE6] tracking-tight leading-[1.08]">
              Discover the Stories History Never Forgot
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#B8B2A6] leading-relaxed max-w-2xl">
              Explore historical mysteries, legendary discoveries, lost civilizations and
              extraordinary events through AI-powered storytelling.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#C9A24D] hover:bg-[#DDB967] text-[#07090E] font-semibold text-sm transition-colors shadow-lg"
              >
                <BookOpen className="w-4 h-4" />
                <span>Explore History</span>
              </Link>
              <Link
                to="/ask-ai"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#10192B] hover:bg-[#182540] border border-[#C9A24D]/45 text-[#F3EFE6] font-semibold text-sm transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[#C9A24D]" />
                <span>Ask AI</span>
              </Link>
              <Link
                to="/animated-stories"
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#DDB967] hover:text-[#F3EFE6] transition-colors"
              >
                <Film className="w-4 h-4" />
                <span>Watch Animated Reconstructions →</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-20 pt-14">
        {/* Featured Historical Stories */}
        <section>
          <SectionHeader
            eyebrow="Curated Vault Selection"
            title="Featured Historical Stories"
            linkTo="/explore"
            linkLabel="Explore All Stories"
          />
          {loading ? (
            <SkeletonGrid count={6} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((article) => (
                <ArticleCard key={article.slug} article={article} />
              ))}
            </div>
          )}
        </section>

        {/* Most Explored Topics */}
        <section className="rounded-2xl border border-[#C9A24D]/20 bg-[#0B111E] p-6 sm:p-8">
          <SectionHeader
            eyebrow="Reader Archive Index"
            title="Most Explored Topics"
            linkTo="/explore?sort=popular"
            linkLabel="Full Rankings"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {mostExplored.map((item, idx) => (
              <Link
                key={item.slug}
                to={`/article/${item.slug}`}
                className="group p-4 rounded-xl bg-[#07090E]/75 border border-white/8 hover:border-[#C9A24D]/45 transition-all"
              >
                <div className="flex items-center justify-between text-[11px] font-mono-archival text-[#C9A24D] mb-2">
                  <span>DOSSIER 0{idx + 1}</span>
                  <span>{item.historicalDate}</span>
                </div>
                <h3 className="font-serif-display text-lg font-semibold text-[#F3EFE6] group-hover:text-[#DDB967] transition-colors line-clamp-2">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs text-[#8D95A5] line-clamp-2">{item.description}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured Animated Stories */}
        <section>
          <SectionHeader
            eyebrow="Visual Reconstructions · Voice-Over & Subtitles"
            title="Featured Animated Stories"
            linkTo="/animated-stories"
            linkLabel="Open Documentary Theatre"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {animations.map((anim) => (
              <Link
                key={anim.id}
                to={`/animated-stories?topic=${anim.id}`}
                className="group rounded-xl border border-[#C9A24D]/25 bg-[#0D1424] p-6 hover:border-[#C9A24D]/60 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-mono-archival uppercase tracking-widest text-[#07090E] bg-[#C9A24D] px-2.5 py-1 rounded font-semibold">
                      <Film className="w-3 h-3" />
                      Interactive Explainer
                    </span>
                    <span className="font-mono-archival text-xs text-[#969EB0]">
                      {anim.durationLabel} · {anim.chapters.length} Chapters
                    </span>
                  </div>
                  <h3 className="font-serif-display text-2xl font-semibold text-[#F3EFE6] group-hover:text-[#DDB967] transition-colors">
                    {anim.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#B8B2A6] leading-relaxed">{anim.summary}</p>
                </div>
                <div className="mt-5 pt-3 border-t border-white/8 flex items-center justify-between text-xs text-[#DDB967] font-medium">
                  <span>{anim.reconstructionNotice}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Mysterious Events */}
        <section>
          <SectionHeader
            eyebrow="Category A · Archival Inquiries"
            title="Mysterious Events"
            icon={<Compass className="w-5 h-5 text-[#C9A24D]" />}
            linkTo="/categories/mysterious-events"
            linkLabel="View All Mysteries"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {mysterious.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </section>

        {/* Famous Historical Disasters */}
        <section>
          <SectionHeader
            eyebrow="Category B · Maritime Chronicles"
            title="Famous Historical Disasters"
            icon={<Ship className="w-5 h-5 text-[#C9A24D]" />}
            linkTo="/categories/famous-ships-disasters"
            linkLabel="View All Disasters"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {disasters.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </section>

        {/* Ancient Civilizations */}
        <section>
          <SectionHeader
            eyebrow="Category C · Ancient Worlds"
            title="Ancient Civilizations"
            icon={<Landmark className="w-5 h-5 text-[#C9A24D]" />}
            linkTo="/categories/ancient-civilizations"
            linkLabel="View All Civilizations"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {civilizations.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </section>

        {/* Latest Historical Discoveries */}
        <section>
          <SectionHeader
            eyebrow="Categories D & E · 1799–2026 Breakthroughs"
            title="Latest Historical Discoveries"
            icon={<Microscope className="w-5 h-5 text-[#C9A24D]" />}
            linkTo="/categories/modern-history-discoveries"
            linkLabel="Explore Discoveries"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestDiscoveries.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </section>

        {/* Ask History AI Section */}
        <section className="rounded-2xl border border-[#C9A24D]/30 bg-linear-to-br from-[#0F182B] to-[#080B12] p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-mono-archival uppercase tracking-widest text-[#C9A24D]">
                <Flame className="w-4 h-4" />
                <span>Ask History AI · Fact-Checked Research Assistant</span>
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#F3EFE6]">
                Interrogate the Historical Archive
              </h2>
              <p className="text-sm sm:text-base text-[#B8B2A6] leading-relaxed">
                Ask questions about shipwrecks, ancient ruins, aviation disappearances, or recent
                2024–2026 excavations. Every response distinguishes verified historical records from
                disputed claims and folklore—with archival citations.
              </p>

              <form onSubmit={handleQuickAiSubmit} className="flex flex-col sm:flex-row gap-3 pt-2">
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder="Ask any historical question (e.g., Why did Titanic sink?)"
                  className="flex-1 rounded-lg bg-[#07090E] border border-[#C9A24D]/35 px-4 py-3 text-sm text-[#F3EFE6] placeholder-[#7D8596] focus:outline-none focus:border-[#DDB967]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#C9A24D] hover:bg-[#DDB967] text-[#07090E] font-semibold text-sm transition-colors cursor-pointer shrink-0"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Ask History AI</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-5 space-y-2.5">
              <div className="text-xs font-mono-archival uppercase tracking-widest text-[#8D95A5]">
                Example Questions
              </div>
              <div className="grid grid-cols-1 gap-2">
                {QUICK_AI_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => navigate(`/ask-ai?q=${encodeURIComponent(prompt)}`)}
                    className="text-left px-4 py-2.5 rounded-lg bg-[#07090E]/70 hover:bg-[#131D31] border border-white/10 hover:border-[#C9A24D]/45 text-xs sm:text-sm text-[#F3EFE6] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  >
                    <span>{prompt}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#C9A24D] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

const SectionHeader: React.FC<{
  eyebrow: string;
  title: string;
  linkTo: string;
  linkLabel: string;
  icon?: React.ReactNode;
}> = ({ eyebrow, title, linkTo, linkLabel, icon }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
    <div>
      <div className="text-[11px] font-mono-archival uppercase tracking-[0.2em] text-[#C9A24D]">
        {eyebrow}
      </div>
      <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#F3EFE6] mt-1 flex items-center gap-2.5">
        {icon}
        <span>{title}</span>
      </h2>
    </div>
    <Link
      to={linkTo}
      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#DDB967] hover:text-[#F3EFE6] transition-colors shrink-0"
    >
      <span>{linkLabel}</span>
      <ArrowRight className="w-3.5 h-3.5" />
    </Link>
  </div>
);

const SkeletonGrid: React.FC<{ count: number }> = ({ count }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="h-80 rounded-xl border border-white/8 bg-[#0D1424] animate-pulse"
      />
    ))}
  </div>
);
