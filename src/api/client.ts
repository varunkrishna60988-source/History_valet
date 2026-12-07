import type {
  AiChatResponse,
  AnimationMetadata,
  ArticleDetail,
  ArticleSummary,
  CategoryInfo,
} from '../types/history';

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    throw new Error(errBody || `Request failed with status ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function getCategories(): Promise<CategoryInfo[]> {
  const data = await fetchJson<{ categories: CategoryInfo[] }>('/api/categories');
  return data.categories;
}

export async function getArticles(params?: {
  category?: string;
  featured?: boolean;
  hasAnimation?: boolean;
  search?: string;
  sort?: 'popular' | 'recent' | 'title';
  limit?: number;
}): Promise<ArticleSummary[]> {
  const query = new URLSearchParams();
  if (params?.category) query.set('category', params.category);
  if (params?.featured) query.set('featured', 'true');
  if (params?.hasAnimation) query.set('hasAnimation', 'true');
  if (params?.search) query.set('search', params.search);
  if (params?.sort) query.set('sort', params.sort);
  if (params?.limit) query.set('limit', String(params.limit));
  const qs = query.toString();
  const data = await fetchJson<{ articles: ArticleSummary[] }>(
    `/api/articles${qs ? `?${qs}` : ''}`
  );
  return data.articles;
}

export async function getArticleBySlug(slug: string): Promise<ArticleDetail> {
  const data = await fetchJson<{ article: ArticleDetail }>(
    `/api/articles/${encodeURIComponent(slug)}`
  );
  return data.article;
}

export async function searchHistory(q: string): Promise<ArticleSummary[]> {
  const data = await fetchJson<{ results: ArticleSummary[] }>(
    `/api/search?q=${encodeURIComponent(q)}`
  );
  return data.results;
}

export async function getAnimationsCatalog(): Promise<AnimationMetadata[]> {
  const data = await fetchJson<{ animations: AnimationMetadata[] }>('/api/animations');
  return data.animations;
}

export async function askHistoryAi(payload: {
  sessionId: string;
  question: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}): Promise<AiChatResponse> {
  return fetchJson<AiChatResponse>('/api/ask-history', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}
