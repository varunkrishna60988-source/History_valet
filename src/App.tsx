import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { CategoriesPage } from './pages/CategoriesPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { AnimatedStoriesPage } from './pages/AnimatedStoriesPage';
import { AskAiPage } from './pages/AskAiPage';
import { AboutPage } from './pages/AboutPage';
import { SearchResultsPage } from './pages/SearchResultsPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col bg-[#07090E] text-[#F3EFE6]">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/categories/:slug" element={<CategoriesPage />} />
            <Route path="/article/:slug" element={<ArticleDetailPage />} />
            <Route path="/animated-stories" element={<AnimatedStoriesPage />} />
            <Route path="/ask-ai" element={<AskAiPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
};

export default App;
