import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import express from 'express';
import cors from 'cors';
import {
  getAiConversationHistory,
  getArticleBySlug,
  getDb,
  insertArticle,
  listArticles,
  listCategories,
} from './db.js';
import { seedDatabase } from './seed.js';
import { ANIMATIONS_CATALOG } from './animationsData.js';
import { askHistoryAI } from './aiEngine.js';

const PORT = Number(process.env.PORT || 5000);
const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Initialize SQLite and seed initial 28 historical articles
getDb();
const seedSummary = seedDatabase();

// Health check (never leaks secrets)
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    platform: 'History Vault AI',
    categories: seedSummary.categoriesCount,
    articles: seedSummary.articlesCount,
    aiMode: process.env.GEMINI_API_KEY ? 'gemini+grounded' : 'grounded-vault',
  });
});

// Categories
app.get('/api/categories', (_req, res) => {
  try {
    res.json({ categories: listCategories() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories', detail: String(err) });
  }
});

// Articles list with filtering, search, and sorting
app.get('/api/articles', (req, res) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const featured = req.query.featured === 'true';
    const hasAnimation = req.query.hasAnimation === 'true';
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const sort =
      req.query.sort === 'recent' || req.query.sort === 'title' ? req.query.sort : 'popular';
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined;

    const articles = listArticles({
      category,
      featured,
      hasAnimation,
      search,
      sort,
      limit: Number.isFinite(limit) ? limit : undefined,
    });
    res.json({ articles, total: articles.length });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch articles', detail: String(err) });
  }
});

// Single article detail by slug
app.get('/api/articles/:slug', (req, res) => {
  try {
    const incrementView = req.query.track !== 'false';
    const article = getArticleBySlug(req.params.slug, incrementView);
    if (!article) {
      res.status(404).json({ error: 'Historical article not found' });
      return;
    }
    res.json({ article });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load article', detail: String(err) });
  }
});

// Scalable CMS endpoint to add new articles
app.post('/api/articles', (req, res) => {
  try {
    const body = req.body;
    if (!body?.slug || !body?.title || !body?.categorySlug || !body?.content) {
      res.status(400).json({ error: 'Missing required fields (slug, title, categorySlug, content)' });
      return;
    }
    const created = insertArticle(body);
    res.status(201).json({ article: created });
  } catch (err) {
    res.status(400).json({ error: 'Unable to create article', detail: String(err) });
  }
});

// Global search endpoint
app.get('/api/search', (req, res) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!q) {
      res.json({ query: '', results: [], total: 0 });
      return;
    }
    const results = listArticles({ search: q, sort: 'popular' });
    res.json({ query: q, results, total: results.length });
  } catch (err) {
    res.status(500).json({ error: 'Search failed', detail: String(err) });
  }
});

// Animations catalog
app.get('/api/animations', (_req, res) => {
  res.json({ animations: ANIMATIONS_CATALOG });
});

// Ask History AI endpoint
app.post('/api/ask-history', async (req, res) => {
  try {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    if (!question) {
      res.status(400).json({ error: 'Please provide a historical question.' });
      return;
    }
    const sessionId =
      typeof req.body?.sessionId === 'string' && req.body.sessionId.trim().length > 0
        ? req.body.sessionId.trim()
        : crypto.randomUUID();
    const clientHistory = Array.isArray(req.body?.history) ? req.body.history : undefined;

    const result = await askHistoryAI({ sessionId, question, clientHistory });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Ask History AI failed', detail: String(err) });
  }
});

app.get('/api/ask-history/:sessionId', (req, res) => {
  try {
    const history = getAiConversationHistory(req.params.sessionId);
    res.json({ sessionId: req.params.sessionId, history });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve conversation history', detail: String(err) });
  }
});

// Serve static public images in all environments
const publicImagesDir = path.resolve(process.cwd(), 'public', 'images');
if (fs.existsSync(publicImagesDir)) {
  app.use('/images', express.static(publicImagesDir));
}

// Serve built Vite frontend in production
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(
    `[History Vault AI] Server listening on http://localhost:${PORT} (${seedSummary.articlesCount} articles across ${seedSummary.categoriesCount} categories)`
  );
});
