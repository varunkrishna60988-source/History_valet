import { getDb } from './db.js';
import { MYSTERIOUS_ARTICLES, type SeedArticle } from './articlesData1a.js';
import { SHIPS_DISASTERS_ARTICLES } from './articlesData1b.js';
import { ANCIENT_CIVILIZATIONS_ARTICLES } from './articlesData2.js';
import { DISCOVERIES_AND_MODERN_ARTICLES } from './articlesData3.js';
import type { CategorySlug } from '../src/types/history.js';

interface SeedCategory {
  slug: CategorySlug;
  name: string;
  description: string;
  accentLabel: string;
  sortOrder: number;
}

export const CATEGORIES_SEED: SeedCategory[] = [
  {
    slug: 'mysterious-events',
    name: 'Mysterious Historical Events',
    description:
      'Unresolved disappearances, vanished expeditions, and historical enigmas examined through archival logs, navigation records, and forensic science.',
    accentLabel: 'Archival Inquiries',
    sortOrder: 1,
  },
  {
    slug: 'famous-ships-disasters',
    name: 'Famous Ships and Disasters',
    description:
      'Maritime engineering, polar survival, and sea tragedies reconstructed from naval architecture, survivor testimony, and deep-sea wreck surveys.',
    accentLabel: 'Maritime Chronicles',
    sortOrder: 2,
  },
  {
    slug: 'ancient-civilizations',
    name: 'Ancient Civilizations and Lost Places',
    description:
      'Lost cities, submerged-land traditions, and monumental prehistoric complexes studied through stratigraphy, geology, and cultural history.',
    accentLabel: 'Ancient Worlds',
    sortOrder: 3,
  },
  {
    slug: 'historical-discoveries',
    name: 'Historical Discoveries',
    description:
      'Breakthrough excavations, ancient manuscripts, undeciphered scripts, and sunken cargoes that transformed human understanding of the past.',
    accentLabel: 'Milestone Finds',
    sortOrder: 4,
  },
  {
    slug: 'modern-history-discoveries',
    name: 'Modern Historical Events and Discoveries',
    description:
      'Deep-ocean robotics, airborne LiDAR mapping, AI virtual unwrapping, and verified historical discoveries from 1985 through 2026.',
    accentLabel: '2024–2026 Frontier',
    sortOrder: 5,
  },
];

export const ALL_ARTICLES: SeedArticle[] = [
  ...MYSTERIOUS_ARTICLES,
  ...SHIPS_DISASTERS_ARTICLES,
  ...ANCIENT_CIVILIZATIONS_ARTICLES,
  ...DISCOVERIES_AND_MODERN_ARTICLES,
];

export function seedDatabase(): { categoriesCount: number; articlesCount: number } {
  const db = getDb();

  const upsertCat = db.prepare(`
    INSERT INTO categories (slug, name, description, accent_label, sort_order)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      description = excluded.description,
      accent_label = excluded.accent_label,
      sort_order = excluded.sort_order
  `);

  const upsertArticle = db.prepare(`
    INSERT INTO articles (
      slug, title, category_slug, category_name, description, content_json,
      cover_image, publication_date, historical_date, location, read_time_minutes,
      references_json, animation_id, featured, most_explored_score
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      title = excluded.title,
      category_slug = excluded.category_slug,
      category_name = excluded.category_name,
      description = excluded.description,
      content_json = excluded.content_json,
      cover_image = excluded.cover_image,
      publication_date = excluded.publication_date,
      historical_date = excluded.historical_date,
      location = excluded.location,
      read_time_minutes = excluded.read_time_minutes,
      references_json = excluded.references_json,
      animation_id = excluded.animation_id,
      featured = excluded.featured,
      most_explored_score = excluded.most_explored_score
  `);

  db.exec('BEGIN TRANSACTION;');
  try {
    for (const c of CATEGORIES_SEED) {
      upsertCat.run(c.slug, c.name, c.description, c.accentLabel, c.sortOrder);
    }

    for (const a of ALL_ARTICLES) {
      upsertArticle.run(
        a.slug,
        a.title,
        a.categorySlug,
        a.categoryName,
        a.description,
        JSON.stringify(a.content),
        a.coverImage,
        a.publicationDate,
        a.historicalDate,
        a.location,
        a.readTimeMinutes,
        JSON.stringify(a.references),
        a.animationId ?? null,
        a.featured ? 1 : 0,
        a.mostExploredScore
      );
    }
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }

  return {
    categoriesCount: CATEGORIES_SEED.length,
    articlesCount: ALL_ARTICLES.length,
  };
}
