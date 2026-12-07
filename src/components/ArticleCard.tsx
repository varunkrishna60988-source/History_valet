import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, Film, MapPin } from 'lucide-react';
import type { ArticleSummary } from '../types/history';

interface ArticleCardProps {
  article: ArticleSummary;
  compact?: boolean;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ article, compact = false }) => {
  return (
    <article className="group rounded-xl border border-[#C9A24D]/18 bg-[#0D1424] overflow-hidden flex flex-col hover:border-[#C9A24D]/50 hover:-translate-y-0.5 transition-all duration-300 shadow-lg">
      <Link to={`/article/${article.slug}`} className="relative aspect-16/10 overflow-hidden bg-[#07090E]">
        <img
          src={article.coverImage}
          alt={article.title}
          loading="lazy"
          onError={(e) => {
            const target = e.currentTarget;
            target.style.display = 'none';
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
        />
        <div className="absolute inset-0 bg-linear-to-t from-[#0D1424] via-transparent to-black/30" />

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded bg-[#07090E]/82 backdrop-blur-sm border border-[#C9A24D]/30 text-[10px] font-mono-archival uppercase tracking-wider text-[#DDB967]">
            {article.categoryName}
          </span>
          {article.animationId && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#C9A24D] text-[#07090E] text-[10px] font-mono-archival font-semibold uppercase tracking-wider shadow">
              <Film className="w-3 h-3" />
              <span>Animated</span>
            </span>
          )}
        </div>
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono-archival text-[#8D95A5] mb-2">
          <span className="inline-flex items-center gap-1 text-[#C9A24D]">
            <Calendar className="w-3 h-3" />
            {article.historicalDate}
          </span>
          {!compact && (
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {article.readTimeMinutes} min read
            </span>
          )}
        </div>

        <Link to={`/article/${article.slug}`}>
          <h3 className="font-serif-display text-xl font-semibold text-[#F3EFE6] group-hover:text-[#DDB967] transition-colors leading-snug line-clamp-2">
            {article.title}
          </h3>
        </Link>

        <p className="mt-2.5 text-sm text-[#B8B2A6] leading-relaxed line-clamp-3 flex-1">
          {article.description}
        </p>

        <div className="mt-4 pt-3 border-t border-white/8 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] text-[#7D8596] truncate max-w-[60%]">
            <MapPin className="w-3 h-3 shrink-0 text-[#8E7235]" />
            <span className="truncate">{article.location}</span>
          </span>
          <Link
            to={`/article/${article.slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#DDB967] hover:text-[#F3EFE6] transition-colors shrink-0"
          >
            <span>Read More</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </article>
  );
};
