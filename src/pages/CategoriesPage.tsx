import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Compass, Landmark, Microscope, Ship, Sparkles } from 'lucide-react';
import { getArticles, getCategories } from '../api/client';
import { ArticleCard } from '../components/ArticleCard';
import type { ArticleSummary, CategoryInfo } from '../types/history';

function categoryIcon(slug: string) {
  switch (slug) {
    case 'mysterious-events':
      return <Compass className="w-6 h-6 text-[#C9A24D]" />;
    case 'famous-ships-disasters':
      return <Ship className="w-6 h-6 text-[#C9A24D]" />;
    case 'ancient-civilizations':
      return <Landmark className="w-6 h-6 text-[#C9A24D]" />;
    case 'historical-discoveries':
      return <Microscope className="w-6 h-6 text-[#C9A24D]" />;
    default:
      return <Sparkles className="w-6 h-6 text-[#C9A24D]" />;
  }
}

export const CategoriesPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getCategories(),
      getArticles(slug ? { category: slug, sort: 'popular' } : { sort: 'popular' }),
    ])
      .then(([cats, arts]) => {
        setCategories(cats);
        setArticles(arts);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const activeCategory = slug ? categories.find((c) => c.slug === slug) : null;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 animate-fade-up">
      <div className="border-b border-[#C9A24D]/20 pb-8 mb-10">
        <div className="text-xs font-mono-archival uppercase tracking-[0.2em] text-[#C9A24D]">
          {activeCategory ? activeCategory.accentLabel : 'Archival Classification'}
        </div>
        <h1 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#F3EFE6] mt-2">
          {activeCategory ? activeCategory.name : 'Historical Categories'}
        </h1>
        <p className="mt-3 text-base text-[#B8B2A6] max-w-2xl">
          {activeCategory
            ? activeCategory.description
            : 'Five curated thematic collections covering mysteries, maritime disasters, ancient civilizations, archaeological breakthroughs, and 2024–2026 discoveries.'}
        </p>
        {activeCategory && (
          <Link
            to="/categories"
            className="inline-block mt-4 text-xs font-mono-archival uppercase tracking-wider text-[#DDB967] hover:underline"
          >
            ← View All 5 Categories
          </Link>
        )}
      </div>

      {/* Category Cards Overview */}
      {!slug && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              to={`/categories/${cat.slug}`}
              className="group rounded-xl border border-[#C9A24D]/22 bg-[#0D1424] p-6 hover:border-[#C9A24D]/60 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-[#07090E] border border-[#C9A24D]/30 flex items-center justify-center">
                    {categoryIcon(cat.slug)}
                  </div>
                  <span className="font-mono-archival text-xs text-[#C9A24D] bg-[#07090E] px-2.5 py-1 rounded border border-[#C9A24D]/25">
                    {cat.articleCount ?? 0} Stories
                  </span>
                </div>
                <div className="text-[10px] font-mono-archival uppercase tracking-widest text-[#8D95A5]">
                  {cat.accentLabel}
                </div>
                <h2 className="font-serif-display text-2xl font-bold text-[#F3EFE6] group-hover:text-[#DDB967] transition-colors mt-1">
                  {cat.name}
                </h2>
                <p className="mt-2.5 text-sm text-[#B8B2A6] leading-relaxed">{cat.description}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/8 flex items-center justify-between text-xs font-semibold text-[#DDB967]">
                <span>Open Collection</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Articles Grid */}
      <div>
        <h2 className="font-serif-display text-2xl font-bold text-[#F3EFE6] mb-6">
          {activeCategory ? `Stories in ${activeCategory.name}` : 'All Categorized Dossiers'}
        </h2>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-80 rounded-xl bg-[#0D1424] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
