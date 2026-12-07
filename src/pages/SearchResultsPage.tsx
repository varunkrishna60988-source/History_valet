import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Sparkles } from 'lucide-react';
import { searchHistory } from '../api/client';
import { ArticleCard } from '../components/ArticleCard';
import type { ArticleSummary } from '../types/history';

export const SearchResultsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [results, setResults] = useState<ArticleSummary[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = searchParams.get('q') || '';
    setQueryInput(q);
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    searchHistory(q)
      .then(setResults)
      .finally(() => setLoading(false));
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = queryInput.trim();
    if (trimmed) {
      setSearchParams({ q: trimmed });
    }
  };

  const activeQuery = searchParams.get('q') || '';

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 animate-fade-up">
      <div className="border-b border-[#C9A24D]/20 pb-8 mb-8 space-y-4">
        <div className="text-xs font-mono-archival uppercase tracking-[0.2em] text-[#C9A24D]">
          Global Archive Search
        </div>
        <h1 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#F3EFE6]">
          Search Results{activeQuery ? ` for “${activeQuery}”` : ''}
        </h1>

        <form onSubmit={handleSubmit} className="flex gap-3 max-w-2xl pt-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8D95A5] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Search historical topics, ships, dates, or discoveries..."
              className="w-full rounded-lg bg-[#0D1424] border border-white/15 pl-10 pr-4 py-2.5 text-sm text-[#F3EFE6] placeholder-[#7D8596] focus:outline-none focus:border-[#C9A24D]/60"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#C9A24D] hover:bg-[#DDB967] text-[#07090E] text-sm font-semibold cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-80 rounded-xl bg-[#0D1424] animate-pulse" />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#0B111E] p-10 text-center space-y-4">
          <p className="text-[#B8B2A6]">
            {activeQuery
              ? `No archive dossiers matched “${activeQuery}”.`
              : 'Enter a keyword above to search the History Vault AI archive.'}
          </p>
          {activeQuery && (
            <Link
              to={`/ask-ai?q=${encodeURIComponent(activeQuery)}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#131D31] border border-[#C9A24D]/40 text-xs font-semibold text-[#DDB967]"
            >
              <Sparkles className="w-4 h-4" />
              <span>Ask History AI about “{activeQuery}”</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="text-xs font-mono-archival text-[#8D95A5]">
            Found {results.length} matching {results.length === 1 ? 'dossier' : 'dossiers'}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
