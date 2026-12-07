export type CategorySlug =
  | 'mysterious-events'
  | 'famous-ships-disasters'
  | 'ancient-civilizations'
  | 'historical-discoveries'
  | 'modern-history-discoveries';

export interface TimelineEntry {
  time: string;
  title: string;
  detail: string;
}

export interface KeyEntity {
  name: string;
  role: string;
  description: string;
}

export interface FactVsTheory {
  confirmedFacts: string[];
  scientificExplanations: string[];
  disputedOrLegends: string[];
}

export interface ReferenceItem {
  title: string;
  publisher: string;
  year: string;
  url: string;
}

export interface ArticleContent {
  historicalIntroduction: string;
  whenAndWhere: {
    dates: string;
    location: string;
    coordinates?: string;
    era: string;
    summary: string;
  };
  backgroundContext: string[];
  chronologicalAccount: {
    overview: string;
    timeline: TimelineEntry[];
  };
  keyEntities: KeyEntity[];
  officialFindings: string[];
  aftermath: string[];
  discoveriesSoFar: string[];
  whatRemainsUnknown: string[];
  factVsTheory: FactVsTheory;
  historicalImpact: string[];
  interestingFacts: string[];
}

export interface ArticleSummary {
  id: number;
  slug: string;
  title: string;
  categorySlug: CategorySlug;
  categoryName: string;
  description: string;
  coverImage: string;
  publicationDate: string;
  historicalDate: string;
  location: string;
  readTimeMinutes: number;
  animationId: string | null;
  featured: boolean;
  mostExploredScore: number;
  viewsCount: number;
}

export interface ArticleDetail extends ArticleSummary {
  content: ArticleContent;
  references: ReferenceItem[];
  relatedArticles?: ArticleSummary[];
}

export interface CategoryInfo {
  id: number;
  slug: CategorySlug;
  name: string;
  description: string;
  accentLabel: string;
  sortOrder: number;
  articleCount?: number;
}

export interface AnimationChapter {
  id: string;
  title: string;
  timestampLabel: string;
  durationSeconds: number;
  subtitle: string;
  narration: string;
  factTag: string;
}

export interface AnimationMetadata {
  id: 'bermuda-triangle' | 'titanic' | 'pompeii' | 'mh370';
  title: string;
  subtitle: string;
  articleSlug: string;
  durationLabel: string;
  reconstructionNotice: string;
  summary: string;
  chapters: AnimationChapter[];
}

export interface AiCitation {
  slug: string;
  title: string;
  categoryName: string;
  historicalDate: string;
  references: ReferenceItem[];
}

export interface AiChatResponse {
  sessionId: string;
  answer: string;
  mode: 'gemini' | 'grounded-vault';
  confidenceNote: string;
  factsSummary: string[];
  disputedOrUnknownNote?: string;
  citations: AiCitation[];
  suggestedFollowUps: string[];
}
