import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  Film,
  FlaskConical,
  HelpCircle,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { getAnimationsCatalog, getArticleBySlug } from '../api/client';
import { ArticleCard } from '../components/ArticleCard';
import { DocumentaryPlayer } from '../components/DocumentaryPlayer';
import type { AnimationMetadata, ArticleDetail } from '../types/history';

export const ArticleDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [animation, setAnimation] = useState<AnimationMetadata | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);

    Promise.all([getArticleBySlug(slug), getAnimationsCatalog()])
      .then(([art, anims]) => {
        setArticle(art);
        if (art.animationId) {
          setAnimation(anims.find((a) => a.id === art.animationId) ?? null);
        } else {
          setAnimation(null);
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load article');
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 space-y-6">
        <div className="h-80 rounded-2xl bg-[#0D1424] animate-pulse" />
        <div className="h-12 w-2/3 rounded bg-[#0D1424] animate-pulse" />
        <div className="h-64 rounded-xl bg-[#0D1424] animate-pulse" />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center space-y-4">
        <h1 className="font-serif-display text-3xl font-bold text-[#F3EFE6]">
          Historical Dossier Not Found
        </h1>
        <p className="text-[#B8B2A6]">
          {error || 'The requested historical record does not exist in our vault.'}
        </p>
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C9A24D] text-[#07090E] font-semibold text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Explore History</span>
        </Link>
      </div>
    );
  }

  const c = article.content;

  return (
    <article className="animate-fade-up">
      {/* Hero Banner */}
      <header className="relative border-b border-[#C9A24D]/20 bg-[#07090E]">
        <div className="relative h-72 sm:h-96 w-full overflow-hidden">
          <img
            src={article.coverImage}
            alt={article.title}
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-linear-to-t from-[#07090E] via-[#07090E]/75 to-black/40" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 -mt-36 sm:-mt-44 pb-10">
          <Link
            to={`/categories/${article.categorySlug}`}
            className="inline-flex items-center gap-2 text-xs font-mono-archival uppercase tracking-widest text-[#DDB967] bg-[#0B111E]/90 border border-[#C9A24D]/35 px-3 py-1 rounded-full hover:bg-[#131D31] transition-colors"
          >
            <span>{article.categoryName}</span>
          </Link>

          <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-[3.25rem] font-bold text-[#F3EFE6] mt-4 leading-[1.1] max-w-4xl">
            {article.title}
          </h1>

          <p className="mt-4 text-base sm:text-lg text-[#D5CFC2] max-w-3xl leading-relaxed">
            {article.description}
          </p>

          {/* Archival Metadata Strip */}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono-archival text-[#B8B2A6] border-t border-white/10 pt-4">
            <span className="inline-flex items-center gap-1.5 text-[#DDB967]">
              <Calendar className="w-3.5 h-3.5" />
              {article.historicalDate}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C9A24D]" />
              {article.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#C9A24D]" />
              {article.readTimeMinutes} min archival read
            </span>
            {animation && (
              <a
                href="#animated-explainer"
                className="inline-flex items-center gap-1.5 text-[#07090E] bg-[#C9A24D] px-2.5 py-0.5 rounded font-semibold"
              >
                <Film className="w-3.5 h-3.5" />
                Includes Animated Explainer
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Sticky Table of Contents Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 rounded-xl border border-[#C9A24D]/20 bg-[#0B111E] p-5 space-y-4">
            <div className="text-[11px] font-mono-archival uppercase tracking-widest text-[#C9A24D]">
              Dossier Index
            </div>
            <nav className="space-y-2 text-xs text-[#B8B2A6]">
              {animation && (
                <a href="#animated-explainer" className="block text-[#DDB967] font-semibold hover:underline">
                  ★ Animated Reconstruction
                </a>
              )}
              <a href="#introduction" className="block hover:text-[#F3EFE6]">1. Historical Introduction</a>
              <a href="#when-where" className="block hover:text-[#F3EFE6]">2. When & Where</a>
              <a href="#background" className="block hover:text-[#F3EFE6]">3. Historical Context</a>
              <a href="#chronology" className="block hover:text-[#F3EFE6]">4. Chronological Account</a>
              <a href="#entities" className="block hover:text-[#F3EFE6]">5. Key Figures & Entities</a>
              <a href="#official-findings" className="block hover:text-[#F3EFE6]">6. Official Findings</a>
              <a href="#aftermath" className="block hover:text-[#F3EFE6]">7. Aftermath & Discoveries</a>
              <a href="#unknowns" className="block hover:text-[#F3EFE6]">8. What Remains Unknown</a>
              <a href="#fact-vs-theory" className="block text-[#C9A24D] font-medium hover:underline">
                9. Fact vs. Legend Audit
              </a>
              <a href="#references" className="block hover:text-[#F3EFE6]">10. Sources & References</a>
            </nav>

            <div className="pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() =>
                  navigate(`/ask-ai?q=${encodeURIComponent(`Tell me the key facts and mysteries about ${article.title}`)}`)
                }
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#131D31] hover:bg-[#1B2A46] border border-[#C9A24D]/35 text-xs font-semibold text-[#DDB967] transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ask AI About This</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Article Body */}
        <div className="lg:col-span-9 space-y-12">
          {/* Embedded Animated Historical Explainer */}
          {animation && (
            <section id="animated-explainer" className="scroll-mt-24">
              <div className="flex items-center gap-2 text-xs font-mono-archival uppercase tracking-widest text-[#C9A24D] mb-3">
                <Film className="w-4 h-4" />
                <span>Animated Historical Explainer</span>
              </div>
              <DocumentaryPlayer animation={animation} />
            </section>
          )}

          {/* 1. Historical Introduction */}
          <section id="introduction" className="scroll-mt-24">
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#F3EFE6] mb-4">
              Historical Introduction
            </h2>
            <p className="text-base sm:text-[17px] text-[#E6E0D4] leading-relaxed">
              {c.historicalIntroduction}
            </p>
          </section>

          {/* 2. When and Where */}
          <section
            id="when-where"
            className="scroll-mt-24 rounded-xl border border-[#C9A24D]/25 bg-[#0B111E] p-6"
          >
            <h2 className="font-serif-display text-2xl font-bold text-[#F3EFE6] mb-4 flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#C9A24D]" />
              <span>When and Where</span>
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-3 rounded-lg bg-[#07090E]/70 border border-white/6">
                <dt className="text-[11px] font-mono-archival uppercase tracking-wider text-[#C9A24D]">
                  Dates
                </dt>
                <dd className="mt-1 text-[#F3EFE6]">{c.whenAndWhere.dates}</dd>
              </div>
              <div className="p-3 rounded-lg bg-[#07090E]/70 border border-white/6">
                <dt className="text-[11px] font-mono-archival uppercase tracking-wider text-[#C9A24D]">
                  Location
                </dt>
                <dd className="mt-1 text-[#F3EFE6]">{c.whenAndWhere.location}</dd>
              </div>
              <div className="p-3 rounded-lg bg-[#07090E]/70 border border-white/6">
                <dt className="text-[11px] font-mono-archival uppercase tracking-wider text-[#C9A24D]">
                  Historical Era
                </dt>
                <dd className="mt-1 text-[#F3EFE6]">{c.whenAndWhere.era}</dd>
              </div>
              {c.whenAndWhere.coordinates && (
                <div className="p-3 rounded-lg bg-[#07090E]/70 border border-white/6">
                  <dt className="text-[11px] font-mono-archival uppercase tracking-wider text-[#C9A24D]">
                    Coordinates
                  </dt>
                  <dd className="mt-1 font-mono-archival text-xs text-[#F3EFE6]">
                    {c.whenAndWhere.coordinates}
                  </dd>
                </div>
              )}
            </dl>
            <p className="mt-4 text-sm text-[#B8B2A6]">{c.whenAndWhere.summary}</p>
          </section>

          {/* 3. Background & Historical Context */}
          <section id="background" className="scroll-mt-24 space-y-4">
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#F3EFE6]">
              Background and Historical Context
            </h2>
            {c.backgroundContext.map((para, i) => (
              <p key={i} className="text-base text-[#D5CFC2] leading-relaxed">
                {para}
              </p>
            ))}
          </section>

          {/* 4. Chronological Account */}
          <section id="chronology" className="scroll-mt-24">
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#F3EFE6] mb-3">
              What Actually Happened – Chronological Account
            </h2>
            <p className="text-sm text-[#B8B2A6] mb-6">{c.chronologicalAccount.overview}</p>

            <div className="relative border-l-2 border-[#C9A24D]/35 pl-6 space-y-6 ml-2">
              {c.chronologicalAccount.timeline.map((step, idx) => (
                <div key={idx} className="relative">
                  <span className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-[#C9A24D] border-2 border-[#07090E]" />
                  <div className="font-mono-archival text-xs text-[#C9A24D] uppercase tracking-wider">
                    {step.time}
                  </div>
                  <h3 className="font-serif-display text-xl font-semibold text-[#F3EFE6] mt-0.5">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm sm:text-base text-[#D5CFC2] leading-relaxed">
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Important People, Locations, Ships, Aircraft or Civilizations */}
          <section id="entities" className="scroll-mt-24">
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#F3EFE6] mb-5">
              Key People, Vessels, Sites & Civilizations Involved
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {c.keyEntities.map((ent, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-white/10 bg-[#0D1424] p-5"
                >
                  <div className="text-[11px] font-mono-archival uppercase tracking-wider text-[#C9A24D]">
                    {ent.role}
                  </div>
                  <h3 className="font-serif-display text-xl font-semibold text-[#F3EFE6] mt-1">
                    {ent.name}
                  </h3>
                  <p className="mt-2 text-sm text-[#B8B2A6] leading-relaxed">
                    {ent.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 6. Official Investigation Findings */}
          <section id="official-findings" className="scroll-mt-24 space-y-3">
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#F3EFE6]">
              Official Investigation Findings & Historical Records
            </h2>
            <ul className="space-y-3">
              {c.officialFindings.map((item, i) => (
                <li
                  key={i}
                  className="rounded-lg bg-[#0B111E] border border-[#C9A24D]/18 p-4 text-sm sm:text-base text-[#E6E0D4] leading-relaxed"
                >
                  {item}
                </li>
              ))}
            </ul>
          </section>

          {/* 7. Aftermath & What Has Been Discovered So Far */}
          <section id="aftermath" className="scroll-mt-24 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-white/10 bg-[#0D1424] p-6 space-y-3">
              <h2 className="font-serif-display text-2xl font-bold text-[#F3EFE6]">
                What Happened After?
              </h2>
              {c.aftermath.map((p, i) => (
                <p key={i} className="text-sm text-[#D5CFC2] leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0D1424] p-6 space-y-3">
              <h2 className="font-serif-display text-2xl font-bold text-[#F3EFE6]">
                What Has Been Discovered So Far?
              </h2>
              {c.discoveriesSoFar.map((p, i) => (
                <p key={i} className="text-sm text-[#D5CFC2] leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
          </section>

          {/* 8. What Remains Unknown */}
          <section id="unknowns" className="scroll-mt-24 rounded-xl border border-[#C9A24D]/20 bg-[#0B111E] p-6">
            <h2 className="font-serif-display text-2xl font-bold text-[#F3EFE6] mb-3 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#C9A24D]" />
              <span>What Remains Unknown</span>
            </h2>
            <ul className="space-y-2.5 text-sm sm:text-base text-[#D5CFC2]">
              {c.whatRemainsUnknown.map((u, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-[#C9A24D] mt-1">•</span>
                  <span>{u}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 9. Fact vs. Theory Audit Panel */}
          <section id="fact-vs-theory" className="scroll-mt-24 space-y-4">
            <div>
              <div className="text-[11px] font-mono-archival uppercase tracking-[0.2em] text-[#C9A24D]">
                Evidence Verification Matrix
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#F3EFE6] mt-1">
                Confirmed Facts vs. Scientific Explanations vs. Legends
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="rounded-xl border border-[#3E8E68]/40 bg-[#0B1A16] p-5">
                <div className="flex items-center gap-2 text-xs font-mono-archival uppercase tracking-wider text-[#62C595] mb-3">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirmed Historical & Archaeological Facts</span>
                </div>
                <ul className="space-y-2 text-sm text-[#E6E0D4]">
                  {c.factVsTheory.confirmedFacts.map((f, i) => (
                    <li key={i}>• {f}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[#4A7FB5]/40 bg-[#0B1422] p-5">
                <div className="flex items-center gap-2 text-xs font-mono-archival uppercase tracking-wider text-[#79B2EC] mb-3">
                  <FlaskConical className="w-4 h-4" />
                  <span>Scientific & Historical Explanations</span>
                </div>
                <ul className="space-y-2 text-sm text-[#E6E0D4]">
                  {c.factVsTheory.scientificExplanations.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[#C88A36]/40 bg-[#1B1309] p-5">
                <div className="flex items-center gap-2 text-xs font-mono-archival uppercase tracking-wider text-[#E5A952] mb-3">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Disputed Claims, Legends & Unproven Theories</span>
                </div>
                <ul className="space-y-2 text-sm text-[#E6E0D4]">
                  {c.factVsTheory.disputedOrLegends.map((d, i) => (
                    <li key={i}>• {d}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Historical Impact & Interesting Facts */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-white/10 bg-[#0D1424] p-6 space-y-3">
              <h2 className="font-serif-display text-2xl font-bold text-[#F3EFE6]">
                Historical Importance & Impact
              </h2>
              <ul className="space-y-2 text-sm text-[#D5CFC2]">
                {c.historicalImpact.map((item, i) => (
                  <li key={i}>• {item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#C9A24D]/25 bg-[#0D1424] p-6 space-y-3">
              <h2 className="font-serif-display text-2xl font-bold text-[#DDB967]">
                Interesting Archival Facts
              </h2>
              <ul className="space-y-2 text-sm text-[#D5CFC2]">
                {c.interestingFacts.map((item, i) => (
                  <li key={i}>• {item}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* 10. References & Reliable Sources */}
          <section id="references" className="scroll-mt-24 border-t border-[#C9A24D]/20 pt-8">
            <h2 className="font-serif-display text-2xl font-bold text-[#F3EFE6] mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#C9A24D]" />
              <span>References & Reliable Sources</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {article.references.map((ref, idx) => (
                <a
                  key={idx}
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-lg border border-white/10 bg-[#0B111E] hover:border-[#C9A24D]/45 p-4 flex items-start justify-between gap-3 transition-colors"
                >
                  <div>
                    <div className="text-sm font-medium text-[#F3EFE6] group-hover:text-[#DDB967]">
                      {ref.title}
                    </div>
                    <div className="text-xs text-[#8D95A5] mt-1">
                      {ref.publisher} · {ref.year}
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#C9A24D] shrink-0 mt-0.5" />
                </a>
              ))}
            </div>
          </section>

          {/* Related Stories */}
          {article.relatedArticles && article.relatedArticles.length > 0 && (
            <section className="border-t border-white/10 pt-10">
              <h2 className="font-serif-display text-2xl font-bold text-[#F3EFE6] mb-6">
                Related Historical Dossiers
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {article.relatedArticles.map((rel) => (
                  <ArticleCard key={rel.slug} article={rel} compact />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </article>
  );
};
