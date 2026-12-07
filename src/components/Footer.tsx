import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#C9A24D]/20 bg-[#05070B] mt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <Compass className="w-5 h-5 text-[#C9A24D]" />
              <span className="font-serif-display text-xl font-bold tracking-wider text-[#F3EFE6]">
                HISTORY VAULT <span className="text-[#C9A24D]">AI</span>
              </span>
            </div>
            <p className="text-sm text-[#969EB0] max-w-md leading-relaxed">
              An interactive historical documentary platform exploring verified maritime disasters,
              ancient civilizations, archaeological discoveries, and unexplained historical events
              with strict distinction between established evidence and legend.
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-mono-archival text-[#C9A24D] bg-[#0D1424] border border-[#C9A24D]/25 px-3 py-1.5 rounded-md">
              <ShieldCheck className="w-4 h-4" />
              <span>Evidence-First Editorial Charter · Zero Fabricated Sources</span>
            </div>
          </div>

          <div>
            <h4 className="font-mono-archival text-xs uppercase tracking-widest text-[#C9A24D] mb-3">
              Archive Sections
            </h4>
            <ul className="space-y-2 text-sm text-[#B8B2A6]">
              <li>
                <Link to="/explore" className="hover:text-[#DDB967] transition-colors">
                  Explore All Stories
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-[#DDB967] transition-colors">
                  Historical Categories
                </Link>
              </li>
              <li>
                <Link to="/animated-stories" className="hover:text-[#DDB967] transition-colors">
                  Animated Explainers
                </Link>
              </li>
              <li>
                <Link to="/ask-ai" className="hover:text-[#DDB967] transition-colors">
                  Ask History AI
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono-archival text-xs uppercase tracking-widest text-[#C9A24D] mb-3">
              Categories
            </h4>
            <ul className="space-y-2 text-sm text-[#B8B2A6]">
              <li>
                <Link to="/categories/mysterious-events" className="hover:text-[#DDB967] transition-colors">
                  Mysterious Events
                </Link>
              </li>
              <li>
                <Link to="/categories/famous-ships-disasters" className="hover:text-[#DDB967] transition-colors">
                  Famous Ships & Disasters
                </Link>
              </li>
              <li>
                <Link to="/categories/ancient-civilizations" className="hover:text-[#DDB967] transition-colors">
                  Ancient Civilizations
                </Link>
              </li>
              <li>
                <Link to="/categories/historical-discoveries" className="hover:text-[#DDB967] transition-colors">
                  Historical Discoveries
                </Link>
              </li>
              <li>
                <Link to="/categories/modern-history-discoveries" className="hover:text-[#DDB967] transition-colors">
                  2024–2026 Discoveries
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#7D8596]">
          <span>© {new Date().getFullYear()} History Vault AI · Digital Museum & Archival Platform</span>
          <Link to="/about" className="hover:text-[#C9A24D] transition-colors">
            Editorial Standards & Fact-Checking Methodology
          </Link>
        </div>
      </div>
    </footer>
  );
};
