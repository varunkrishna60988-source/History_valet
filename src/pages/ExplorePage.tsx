import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Film, Search, SlidersHorizontal } from 'lucide-react';
import { getArticles, getCategories } from '../api/client';
import { ArticleCard } from '../components/ArticleCard';
import type { ArticleSummary, CategoryInfo } from '../types/history';

export const ExplorePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'all';
  const initialSort = (searchParams.get('sort') as 'popular' | 'recent' | 'title') || 'popular';

  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [sortBy, setSortBy] = useState<'popular' | 'recent' | 'title'>(initialSort);
  const [onlyAnimated, setOnlyAnimated] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => undefined);
  }, []);

  useEffect(() => {
    setLoading(true);
    getArticles({
      category: selectedCategory,
      sort: sortBy,
      hasAnimation: onlyAnimated,
      search: searchFilter.trim() || undefined,
    })
      .then(setArticles)
      .finally(() => setLoading(false));
  }, [selectedCategory, sortBy, onlyAnimated, searchFilter]);

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 animate-fade-up">
      <div className="border-b border-[#C9A24D]/20 pb-8 mb-8">
        <div className="text-xs font-mono-archival uppercase tracking-[0.2em] text-[#C9A24D]">
          Complete Digital Museum Collection
        </div>
        <h1 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#F3EFE6] mt-2">
          Explore History
        </h1>
        <p className="mt-3 text-base text-[#B8B2A6] max-w-2xl">
          Browse every historical dossier stored in the History Vault AI archive—filter by era,
          category, animated reconstructions, or keyword.
        </p>
      </div>

      {/* Controls Bar */}
      <div className="rounded-xl border border-[#C9A24D]/20 bg-[#0B111E] p-4 sm:p-5 mb-8 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8D95A5] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Filter archive by title, location, expedition, or date..."
              className="w-full rounded-lg bg-[#07090E] border border-white/12 pl-10 pr-4 py-2.5 text-sm text-[#F3EFE6] placeholder-[#7D8596] focus:outline-none focus:border-[#C9A24D]/60"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-[#B8B2A6] cursor-pointer px-3 py-2 rounded-lg bg-[#07090E] border border-white/12">
              <input
                type="checkbox"
                checked={onlyAnimated}
                onChange={(e) => setOnlyAnimated(e.target.checked)}
                className="accent-[#C9A24D]"
              />
              <Film className="w-3.5 h-3.5 text-[#C9A24D]" />
              <span>Animated Stories Only</span>
            </label>

            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#07090E] border border-white/12">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#C9A24D]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'popular' | 'recent' | 'title')}
                aria-label="Sort historical stories"
                className="bg-transparent text-xs text-[#F3EFE6] focus:outline-none cursor-pointer"
              >
                <option value="popular" className="bg-[#0B111E]">Most Explored</option>
                <option value="recent" className="bg-[#0B111E]">Latest Published</option>
                <option value="title" className="bg-[#0B111E]">Alphabetical (A–Z)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Filter className="w-3.5 h-3.5 text-[#8D95A5] mr-1" />
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#C9A24D] text-[#07090E] font-semibold'
                : 'bg-[#131D31] text-[#B8B2A6] hover:text-[#F3EFE6]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => handleCategoryChange(cat.slug)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                selectedCategory === cat.slug
                  ? 'bg-[#C9A24D] text-[#07090E] font-semibold'
                  : 'bg-[#131D31] text-[#B8B2A6] hover:text-[#F3EFE6]'
              }`}
            >
              {cat.name} ({cat.articleCount ?? 0})
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-5 text-xs font-mono-archival text-[#8D95A5]">
        Showing {articles.length} verified historical {articles.length === 1 ? 'dossier' : 'dossiers'}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-80 rounded-xl bg-[#0D1424] animate-pulse border border-white/8" />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#0B111E] p-12 text-center">
          <p className="text-[#B8B2A6]">No matching dossiers found for your current filters.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setOnlyAnimated(false);
              setSearchFilter('');
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-[#C9A24D] text-[#07090E] text-xs font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      )}
    </div>
  );
};
