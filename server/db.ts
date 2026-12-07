import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type {
  ArticleContent,
  ArticleDetail,
  ArticleSummary,
  CategoryInfo,
  CategorySlug,
  ReferenceItem,
} from '../src/types/history.js';

const DEFAULT_DB_PATH = path.resolve(process.cwd(), 'data', 'history_vault.db');

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const dbPath = process.env.DB_PATH
    ? path.resolve(process.cwd(), process.env.DB_PATH)
    : DEFAULT_DB_PATH;
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      accent_label TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      category_slug TEXT NOT NULL,
      category_name TEXT NOT NULL,
      description TEXT NOT NULL,
      content_json TEXT NOT NULL,
      cover_image TEXT NOT NULL,
      publication_date TEXT NOT NULL,
      historical_date TEXT NOT NULL,
      location TEXT NOT NULL,
      read_time_minutes INTEGER NOT NULL DEFAULT 8,
      references_json TEXT NOT NULL,
      animation_id TEXT,
      featured INTEGER NOT NULL DEFAULT 0,
      most_explored_score INTEGER NOT NULL DEFAULT 50,
      views_count INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (category_slug) REFERENCES categories(slug)
    );

    CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category_slug);
    CREATE INDEX IF NOT EXISTS idx_articles_featured ON articles(featured);
    CREATE INDEX IF NOT EXISTS idx_articles_animation ON articles(animation_id);

    CREATE TABLE IF NOT EXISTS ai_conversations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      sources_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_ai_session ON ai_conversations(session_id);
  `);

  dbInstance = db;
  return db;
}

interface RawArticleRow {
  id: number;
  slug: string;
  title: string;
  category_slug: string;
  category_name: string;
  description: string;
  content_json?: string;
  cover_image: string;
  publication_date: string;
  historical_date: string;
  location: string;
  read_time_minutes: number;
  references_json?: string;
  animation_id: string | null;
  featured: number;
  most_explored_score: number;
  views_count: number;
}

function mapSummary(row: RawArticleRow): ArticleSummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    categorySlug: row.category_slug as CategorySlug,
    categoryName: row.category_name,
    description: row.description,
    coverImage: row.cover_image,
    publicationDate: row.publication_date,
    historicalDate: row.historical_date,
    location: row.location,
    readTimeMinutes: row.read_time_minutes,
    animationId: row.animation_id,
    featured: Boolean(row.featured),
    mostExploredScore: row.most_explored_score,
    viewsCount: row.views_count,
  };
}

export function listCategories(): CategoryInfo[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT c.id, c.slug, c.name, c.description, c.accent_label, c.sort_order,
              COUNT(a.id) AS article_count
       FROM categories c
       LEFT JOIN articles a ON a.category_slug = c.slug
       GROUP BY c.id
       ORDER BY c.sort_order ASC`
    )
    .all() as Array<{
    id: number;
    slug: string;
    name: string;
    description: string;
    accent_label: string;
    sort_order: number;
    article_count: number;
  }>;

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug as CategorySlug,
    name: r.name,
    description: r.description,
    accentLabel: r.accent_label,
    sortOrder: r.sort_order,
    articleCount: r.article_count,
  }));
}

export interface ArticleQueryFilters {
  category?: string;
  featured?: boolean;
  hasAnimation?: boolean;
  search?: string;
  sort?: 'popular' | 'recent' | 'title';
  limit?: number;
}

export function listArticles(filters: ArticleQueryFilters = {}): ArticleSummary[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: Array<string | number> = [];

  if (filters.category && filters.category !== 'all') {
    conditions.push('category_slug = ?');
    params.push(filters.category);
  }
  if (filters.featured) {
    conditions.push('featured = 1');
  }
  if (filters.hasAnimation) {
    conditions.push('animation_id IS NOT NULL');
  }
  if (filters.search && filters.search.trim().length > 0) {
    const q = `%${filters.search.trim().toLowerCase()}%`;
    conditions.push(
      `(LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(location) LIKE ? OR LOWER(historical_date) LIKE ? OR LOWER(category_name) LIKE ? OR LOWER(content_json) LIKE ?)`
    );
    params.push(q, q, q, q, q, q);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  let orderClause = 'ORDER BY most_explored_score DESC, id ASC';
  if (filters.sort === 'recent') {
    orderClause = 'ORDER BY publication_date DESC, id DESC';
  } else if (filters.sort === 'title') {
    orderClause = 'ORDER BY title ASC';
  }

  const limitClause = filters.limit && filters.limit > 0 ? `LIMIT ${Math.min(filters.limit, 100)}` : '';

  const rows = db
    .prepare(
      `SELECT id, slug, title, category_slug, category_name, description, cover_image,
              publication_date, historical_date, location, read_time_minutes,
              animation_id, featured, most_explored_score, views_count
       FROM articles
       ${whereClause}
       ${orderClause}
       ${limitClause}`
    )
    .all(...params) as unknown as RawArticleRow[];

  return rows.map(mapSummary);
}

export function getArticleBySlug(slug: string, incrementView = true): ArticleDetail | null {
  const db = getDb();
  const row = db
    .prepare(`SELECT * FROM articles WHERE slug = ?`)
    .get(slug) as unknown as RawArticleRow | undefined;

  if (!row || !row.content_json || !row.references_json) return null;

  if (incrementView) {
    db.prepare(`UPDATE articles SET views_count = views_count + 1 WHERE id = ?`).run(row.id);
    row.views_count += 1;
  }

  const relatedRows = db
    .prepare(
      `SELECT id, slug, title, category_slug, category_name, description, cover_image,
              publication_date, historical_date, location, read_time_minutes,
              animation_id, featured, most_explored_score, views_count
       FROM articles
       WHERE category_slug = ? AND slug != ?
       ORDER BY most_explored_score DESC
       LIMIT 3`
    )
    .all(row.category_slug, slug) as unknown as RawArticleRow[];

  return {
    ...mapSummary(row),
    content: JSON.parse(row.content_json) as ArticleContent,
    references: JSON.parse(row.references_json) as ReferenceItem[],
    relatedArticles: relatedRows.map(mapSummary),
  };
}

export function getAllArticlesForAI(): ArticleDetail[] {
  const db = getDb();
  const rows = db.prepare(`SELECT * FROM articles ORDER BY most_explored_score DESC`).all() as unknown as RawArticleRow[];
  return rows
    .filter((r) => r.content_json && r.references_json)
    .map((r) => ({
      ...mapSummary(r),
      content: JSON.parse(r.content_json!) as ArticleContent,
      references: JSON.parse(r.references_json!) as ReferenceItem[],
    }));
}

export function insertArticle(input: {
  slug: string;
  title: string;
  categorySlug: CategorySlug;
  categoryName: string;
  description: string;
  content: ArticleContent;
  coverImage: string;
  publicationDate: string;
  historicalDate: string;
  location: string;
  readTimeMinutes: number;
  references: ReferenceItem[];
  animationId?: string | null;
  featured?: boolean;
  mostExploredScore?: number;
}): ArticleDetail {
  const db = getDb();
  db.prepare(
    `INSERT INTO articles (
      slug, title, category_slug, category_name, description, content_json,
      cover_image, publication_date, historical_date, location, read_time_minutes,
      references_json, animation_id, featured, most_explored_score
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    input.slug,
    input.title,
    input.categorySlug,
    input.categoryName,
    input.description,
    JSON.stringify(input.content),
    input.coverImage,
    input.publicationDate,
    input.historicalDate,
    input.location,
    input.readTimeMinutes,
    JSON.stringify(input.references),
    input.animationId ?? null,
    input.featured ? 1 : 0,
    input.mostExploredScore ?? 70
  );

  const created = getArticleBySlug(input.slug, false);
  if (!created) throw new Error('Failed to retrieve inserted article');
  return created;
}

export function saveAiMessage(
  sessionId: string,
  role: 'user' | 'assistant',
  content: string,
  sources: Array<{ slug: string; title: string }> = []
) {
  const db = getDb();
  db.prepare(
    `INSERT INTO ai_conversations (session_id, role, content, sources_json) VALUES (?, ?, ?, ?)`
  ).run(sessionId, role, content, JSON.stringify(sources));
}

export function getAiConversationHistory(sessionId: string): Array<{
  role: 'user' | 'assistant';
  content: string;
  sources: Array<{ slug: string; title: string }>;
  createdAt: string;
}> {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT role, content, sources_json, created_at
       FROM ai_conversations
       WHERE session_id = ?
       ORDER BY id ASC
       LIMIT 30`
    )
    .all(sessionId) as Array<{
    role: string;
    content: string;
    sources_json: string;
    created_at: string;
  }>;

  return rows.map((r) => ({
    role: r.role as 'user' | 'assistant',
    content: r.content,
    sources: JSON.parse(r.sources_json) as Array<{ slug: string; title: string }>,
    createdAt: r.created_at,
  }));
}
