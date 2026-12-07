import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Compass, Film, Menu, Search, Sparkles, X } from 'lucide-react';
import { searchHistory } from '../api/client';
import type { ArticleSummary } from '../types/history';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/explore', label: 'Explore' },
  { to: '/categories', label: 'Categories' },
  { to: '/animated-stories', label: 'Animated Stories' },
  { to: '/ask-ai', label: 'Ask AI' },
  { to: '/about', label: 'About' },
];

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [quickResults, setQuickResults] = useState<ArticleSummary[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setQuickResults([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        const res = await searchHistory(trimmed);
        setQuickResults(res.slice(0, 5));
      } catch {
        setQuickResults([]);
      }
    }, 220);
    return () => window.clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setShowDropdown(false);
    setMobileOpen(false);
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#C9A24D]/20 bg-[#07090E]/92 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand Crest */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 group"
            onClick={() => setMobileOpen(false)}
          >
            <div className="w-9 h-9 rounded-lg bg-[#10192B] border border-[#C9A24D]/45 flex items-center justify-center text-[#C9A24D] group-hover:border-[#DDB967] transition-colors">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="font-serif-display text-lg sm:text-xl font-bold tracking-wider text-[#F3EFE6] leading-none">
                HISTORY VAULT <span className="text-[#C9A24D]">AI</span>
              </div>
              <div className="text-[10px] font-mono-archival uppercase tracking-[0.2em] text-[#8D95A5] hidden sm:block mt-0.5">
                Interactive Documentary Archive
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive
                      ? 'text-[#DDB967] bg-[#131D31] border border-[#C9A24D]/30'
                      : 'text-[#B8B2A6] hover:text-[#F3EFE6] hover:bg-white/5'
                  }`
                }
              >
                {item.to === '/animated-stories' && <Film className="w-3.5 h-3.5 text-[#C9A24D]" />}
                {item.to === '/ask-ai' && <Sparkles className="w-3.5 h-3.5 text-[#C9A24D]" />}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Global Search Bar (Desktop) */}
          <div className="relative hidden md:block w-64 lg:w-72">
            <form onSubmit={handleSubmit}>
              <Search className="w-4 h-4 text-[#8D95A5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => window.setTimeout(() => setShowDropdown(false), 180)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowDropdown(true);
                }}
                placeholder="Search Titanic, Pompeii, Petra..."
                aria-label="Global historical search"
                className="w-full rounded-lg bg-[#0D1424] border border-white/12 pl-9 pr-3 py-1.5 text-sm text-[#F3EFE6] placeholder-[#7D8596] focus:outline-none focus:border-[#C9A24D]/60 transition-colors"
              />
            </form>

            {showDropdown && quickResults.length > 0 && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[#C9A24D]/25 bg-[#0B111E] shadow-2xl overflow-hidden z-50">
                <div className="px-3 py-2 border-b border-white/8 text-[10px] font-mono-archival uppercase tracking-widest text-[#C9A24D]">
                  Archive Matches
                </div>
                {quickResults.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    onMouseDown={() => {
                      setShowDropdown(false);
                      setQuery('');
                      navigate(`/article/${item.slug}`);
                    }}
                    className="w-full text-left px-3 py-2.5 hover:bg-[#142038] border-b border-white/5 last:border-0 transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-medium text-[#F3EFE6] line-clamp-1">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[#8D95A5] flex items-center justify-between mt-0.5">
                      <span>{item.categoryName}</span>
                      <span className="font-mono-archival text-[#C9A24D]">{item.historicalDate}</span>
                    </div>
                  </button>
                ))}
                <button
                  type="button"
                  onMouseDown={handleSubmit}
                  className="w-full px-3 py-2 text-center text-xs text-[#DDB967] bg-[#10192B] hover:bg-[#182540] transition-colors cursor-pointer"
                >
                  View all search results for “{query}” →
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden p-2 rounded-lg border border-white/10 text-[#B8B2A6] hover:text-[#F3EFE6] hover:bg-white/5"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#C9A24D]/15 bg-[#090D17] px-4 py-4 space-y-3">
          <form onSubmit={handleSubmit} className="relative">
            <Search className="w-4 h-4 text-[#8D95A5] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search historical events, ships, places..."
              className="w-full rounded-lg bg-[#0D1424] border border-white/15 pl-9 pr-3 py-2 text-sm text-[#F3EFE6] placeholder-[#7D8596] focus:outline-none focus:border-[#C9A24D]/60"
            />
          </form>
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium border ${
                    isActive
                      ? 'bg-[#131D31] border-[#C9A24D]/40 text-[#DDB967]'
                      : 'bg-[#0D1424] border-white/8 text-[#B8B2A6]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
