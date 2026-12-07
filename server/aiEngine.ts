import { getAllArticlesForAI, getAiConversationHistory, saveAiMessage } from './db.js';
import type { AiChatResponse, AiCitation, ArticleDetail } from '../src/types/history.js';

interface ScoredArticle {
  article: ArticleDetail;
  score: number;
}

const STOP_WORDS = new Set([
  'the', 'is', 'are', 'was', 'were', 'what', 'where', 'when', 'why', 'how', 'who',
  'did', 'do', 'does', 'can', 'could', 'would', 'should', 'tell', 'me', 'about',
  'of', 'in', 'on', 'at', 'to', 'for', 'from', 'with', 'and', 'or', 'a', 'an',
  'it', 'its', 'they', 'them', 'their', 'this', 'that', 'these', 'those', 'real',
  'actually', 'really', 'happened', 'history', 'historical', 'explain', 'more',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function scoreArticles(query: string, articles: ArticleDetail[]): ScoredArticle[] {
  const qLower = query.toLowerCase();
  const tokens = tokenize(query);

  const aliasBoosts: Array<[RegExp, string]> = [
    [/bermuda|flight 19|cyclops/, 'bermuda-triangle'],
    [/mh370|malaysia|9m-mro|inmarsat|ocean infinity/, 'flight-mh370-disappearance'],
    [/search.*mh370|mh370.*search|debris|réunion|reunion/, 'search-for-flight-mh370'],
    [/roanoke|croatoan|virginia dare|john white/, 'lost-colony-of-roanoke'],
    [/mary celeste|dei gratia|briggs/, 'mary-celeste-mystery'],
    [/franklin|erebus|terror|northwest passage/, 'franklin-expedition'],
    [/tunguska|siberia|1908/, 'tunguska-event-1908'],
    [/titanic.*built|built.*titanic|design.*titanic|rivet|harland/, 'how-titanic-was-designed-and-built'],
    [/passenger.*titanic|why.*travel.*titanic|steerage|third class/, 'why-passengers-travelled-on-titanic'],
    [/how.*titanic.*sank|why.*titanic.*sink|iceberg|sank/, 'how-titanic-sank'],
    [/wreckage.*titanic|rusticle|halomonas|titanic.*wreck.*happen/, 'what-happened-to-titanic-wreckage'],
    [/discover.*titanic|ballard|where.*titanic.*located|1985/, 'discovery-of-titanic-wreck'],
    [/titanic/, 'complete-history-of-rms-titanic'],
    [/lusitania|u-20/, 'sinking-of-the-lusitania'],
    [/shackleton|endurance|weddell/, 'shackleton-endurance-wreck'],
    [/kumari kandam|lemuria|pahruli|tamil/, 'kumari-kandam-history-and-evidence'],
    [/pompeii|vesuvius|pliny|herculaneum/, 'ancient-city-of-pompeii'],
    [/atlantis|plato|timaeus|critias|thera|santorini/, 'lost-city-of-atlantis'],
    [/indus|harappa|mohenjo|dholavira|meluhha/, 'indus-valley-civilization'],
    [/petra|nabataean|khazneh/, 'ancient-city-of-petra'],
    [/gobekli|göbekli|tepe|tas tepeler/, 'mystery-of-gobekli-tepe'],
    [/tutankhamun|king tut|carter|kv62/, 'discovery-of-tutankhamun-tomb'],
    [/dead sea scrolls|qumran/, 'discovery-of-dead-sea-scrolls'],
    [/rosetta|champollion|hieroglyph/, 'rosetta-stone-discovery'],
    [/terracotta|xi'an|xian|qin/, 'terracotta-army-discovery'],
    [/shipwreck|antikythera|uluburun/, 'discovery-of-ancient-shipwrecks'],
    [/lidar|upano|valeriana|maya|amazon/, 'recent-archaeological-discoveries'],
    [/2024|2025|2026|stonehenge|altar stone|herculaneum scroll|vesuvius challenge/, 'important-historical-discoveries-2024-2026'],
  ];

  const boostedSlugs = new Set<string>();
  for (const [pattern, slug] of aliasBoosts) {
    if (pattern.test(qLower)) {
      boostedSlugs.add(slug);
    }
  }

  return articles
    .map((article) => {
      let score = 0;
      if (boostedSlugs.has(article.slug)) score += 60;

      const titleLower = article.title.toLowerCase();
      const descLower = article.description.toLowerCase();
      const fullBlob = JSON.stringify(article.content).toLowerCase();

      if (titleLower.includes(qLower) && qLower.length > 3) score += 45;

      for (const t of tokens) {
        if (titleLower.includes(t)) score += 18;
        if (article.location.toLowerCase().includes(t)) score += 10;
        if (descLower.includes(t)) score += 8;
        if (fullBlob.includes(t)) score += 3;
      }

      return { article, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
}

function classifyQuestionIntent(question: string): {
  asksLocation: boolean;
  asksCause: boolean;
  asksTimeline: boolean;
  asksRealOrMyth: boolean;
  asksUnknown: boolean;
  asksDiscoveries: boolean;
  asksAftermath: boolean;
  asksPeople: boolean;
} {
  const q = question.toLowerCase();
  return {
    asksLocation: /\b(where|location|located|coordinates|place|depth|map|region)\b/.test(q),
    asksCause: /\b(why|cause|caused|how did|reason|sink|sank|disappear|vanish|destroy|destroyed|happen)\b/.test(q),
    asksTimeline: /\b(when|timeline|chronology|sequence|date|next|step)\b/.test(q),
    asksRealOrMyth: /\b(real|myth|legend|proven|true|fact|theory|conspiracy|supernatural|continent|hoax)\b/.test(q),
    asksUnknown: /\b(unknown|unsolved|mystery|still missing|mystery remain|unresolved)\b/.test(q),
    asksDiscoveries: /\b(found|discover|discovered|wreck|excavat|artifact|evidence|2024|2025|2026)\b/.test(q),
    asksAftermath: /\b(after|aftermath|impact|change|reform|result|legacy)\b/.test(q),
    asksPeople: /\b(who|person|people|captain|archaeologist|discoverer|crew|leader)\b/.test(q),
  };
}

function buildGroundedAnswer(
  question: string,
  primary: ArticleDetail,
  secondary: ArticleDetail | undefined,
  isFollowUp: boolean
): {
  answer: string;
  factsSummary: string[];
  disputedOrUnknownNote: string;
  suggestedFollowUps: string[];
} {
  const intent = classifyQuestionIntent(question);
  const c = primary.content;
  const paragraphs: string[] = [];

  if (isFollowUp) {
    paragraphs.push(`Continuing with **${primary.title}** (${primary.historicalDate}):`);
  } else {
    paragraphs.push(`**${primary.title}** — *${primary.historicalDate} · ${primary.location}*`);
    paragraphs.push(c.historicalIntroduction);
  }

  if (intent.asksLocation) {
    paragraphs.push(
      `**Location & Coordinates:** ${c.whenAndWhere.location}${
        c.whenAndWhere.coordinates ? ` (${c.whenAndWhere.coordinates})` : ''
      }. ${c.whenAndWhere.summary}`
    );
  }

  if (intent.asksCause) {
    if (c.officialFindings.length > 0) {
      paragraphs.push(`**What Evidence & Official Investigations Show:**\n${c.officialFindings.map((f) => `- ${f}`).join('\n')}`);
    }
    if (c.factVsTheory.scientificExplanations.length > 0) {
      paragraphs.push(
        `**Scientific & Historical Explanations:**\n${c.factVsTheory.scientificExplanations
          .slice(0, 3)
          .map((s) => `- ${s}`)
          .join('\n')}`
      );
    }
  }

  if (intent.asksTimeline) {
    const steps = c.chronologicalAccount.timeline
      .map((t) => `- **${t.time} — ${t.title}:** ${t.detail}`)
      .join('\n');
    paragraphs.push(`**Chronological Timeline:**\n${steps}`);
  }

  if (intent.asksPeople && c.keyEntities.length > 0) {
    const people = c.keyEntities.map((k) => `- **${k.name}** (*${k.role}*): ${k.description}`).join('\n');
    paragraphs.push(`**Key Figures & Entities Involved:**\n${people}`);
  }

  if (intent.asksDiscoveries && c.discoveriesSoFar.length > 0) {
    paragraphs.push(`**What Has Been Discovered So Far:**\n${c.discoveriesSoFar.map((d) => `- ${d}`).join('\n')}`);
  }

  if (intent.asksAftermath && (c.aftermath.length > 0 || c.historicalImpact.length > 0)) {
    paragraphs.push(
      `**Aftermath & Historical Impact:**\n${[...c.aftermath, ...c.historicalImpact]
        .slice(0, 3)
        .map((a) => `- ${a}`)
        .join('\n')}`
    );
  }

  if (intent.asksRealOrMyth) {
    paragraphs.push(
      `**Confirmed Historical & Scientific Facts:**\n${c.factVsTheory.confirmedFacts
        .map((f) => `- ${f}`)
        .join('\n')}`
    );
    if (c.factVsTheory.disputedOrLegends.length > 0) {
      paragraphs.push(
        `**Legends, Myths & Disputed Claims:**\n${c.factVsTheory.disputedOrLegends
          .map((d) => `- ${d}`)
          .join('\n')}`
      );
    }
  }

  if (intent.asksUnknown || (!intent.asksLocation && !intent.asksCause && !intent.asksTimeline && !intent.asksRealOrMyth && !intent.asksDiscoveries && !intent.asksAftermath && !intent.asksPeople)) {
    if (!intent.asksCause && c.officialFindings.length > 0) {
      paragraphs.push(`**Key Findings:** ${c.officialFindings[0]}`);
    }
    if (c.whatRemainsUnknown.length > 0) {
      paragraphs.push(`**What Remains Unknown:**\n${c.whatRemainsUnknown.map((u) => `- ${u}`).join('\n')}`);
    }
  }

  if (secondary && secondary.slug !== primary.slug && !isFollowUp) {
    paragraphs.push(
      `**Related Context in ${secondary.title}:** ${secondary.description}`
    );
  }

  const disputedOrUnknownNote =
    c.factVsTheory.disputedOrLegends[0] ||
    c.whatRemainsUnknown[0] ||
    'All claims are evaluated against peer-reviewed archaeology and official records.';

  const suggestedFollowUps = [
    `Where was ${primary.title.replace(/^(The |How |Why )/, '')} located or documented?`,
    `What remains unknown about ${primary.title.replace(/^(The |How |Why )/, '')}?`,
    `What myths or disputed theories exist around this topic?`,
  ];

  return {
    answer: paragraphs.join('\n\n'),
    factsSummary: c.factVsTheory.confirmedFacts.slice(0, 3),
    disputedOrUnknownNote,
    suggestedFollowUps,
  };
}

async function tryGeminiGroundedAnswer(
  question: string,
  matchedArticles: ArticleDetail[],
  history: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim().length === 0) return null;

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const contextText = matchedArticles
    .slice(0, 3)
    .map((a) => {
      return `ARTICLE: ${a.title} (${a.historicalDate}, ${a.location})
Summary: ${a.description}
Confirmed Facts: ${a.content.factVsTheory.confirmedFacts.join(' | ')}
Scientific Explanations: ${a.content.factVsTheory.scientificExplanations.join(' | ')}
Disputed/Legends: ${a.content.factVsTheory.disputedOrLegends.join(' | ')}
Official Findings: ${a.content.officialFindings.join(' | ')}
What Remains Unknown: ${a.content.whatRemainsUnknown.join(' | ')}
References: ${a.references.map((r) => `${r.title} (${r.publisher}, ${r.year})`).join('; ')}`;
    })
    .join('\n\n---\n\n');

  const systemPrompt = `You are Ask History AI, a friendly, rigorous museum historian and educator for History Vault AI.
Rules:
1. Ground your answers in verified historical facts, official inquiries, and peer-reviewed science.
2. Clearly distinguish confirmed historical facts, scientific explanations, disputed claims/legends, and what remains unknown.
3. Never invent official reports, quotations, or discoveries.
4. Do NOT include religious/devotional preaching or speculative supernatural claims presented as fact.
5. Keep the tone clear, engaging, educational, and well-structured with concise sections.
6. Cite references when available.

ARCHIVAL CONTEXT FROM HISTORY VAULT DATABASE:
${contextText || 'No direct database match; answer using established historical consensus and clearly state any uncertainties.'}`;

  const contents = [
    ...history.slice(-6).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    })),
    { role: 'user', parts: [{ text: question }] },
  ];

  try {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 900,
          },
        }),
      }
    );

    if (!resp.ok) {
      return null;
    }
    const data = (await resp.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return text && text.trim().length > 0 ? text.trim() : null;
  } catch {
    return null;
  }
}

export async function askHistoryAI(input: {
  sessionId: string;
  question: string;
  clientHistory?: Array<{ role: 'user' | 'assistant'; content: string }>;
}): Promise<AiChatResponse> {
  const question = input.question.trim();
  const articles = getAllArticlesForAI();

  const dbHistory = getAiConversationHistory(input.sessionId);
  const history =
    input.clientHistory && input.clientHistory.length > 0
      ? input.clientHistory
      : dbHistory.map((h) => ({ role: h.role, content: h.content }));

  // Score current question; if ambiguous follow-up (anaphora or weak standalone match), combine with previous conversation context
  let scored = scoreArticles(question, articles);
  let isFollowUp = false;
  const hasAnaphora = /\b(it|its|they|them|their|this|that|there|those|these|the ship|the wreck|the city|the flight|the continent)\b/i.test(
    question
  );

  if (
    history.length > 0 &&
    (scored.length === 0 || scored[0].score < 25 || (hasAnaphora && scored[0].score < 55))
  ) {
    const recentContext = history
      .slice(-4)
      .map((m) => m.content)
      .join(' ');
    const contextScored = scoreArticles(`${question} ${recentContext}`, articles);
    if (contextScored.length > 0 && contextScored[0].score > (scored[0]?.score ?? 0)) {
      scored = contextScored;
      isFollowUp = true;
    }
  }

  saveAiMessage(input.sessionId, 'user', question);

  if (scored.length === 0) {
    const geminiFallback = await tryGeminiGroundedAnswer(question, [], history);
    const answerText =
      geminiFallback ||
      `I checked the History Vault AI archive of 28 curated historical dossiers, and your question ("${question}") doesn't match a specific dossier currently stored in our vault—such as the RMS Titanic, Bermuda Triangle, Flight MH370, Pompeii, Kumari Kandam, Atlantis, Petra, Göbekli Tepe, King Tutankhamun's Tomb, the Rosetta Stone, or 2024–2026 archaeological discoveries.\n\n**How I can help:** Try asking about one of those topics, or check the **Explore History** archive to browse every verified event and discovery.`;

    saveAiMessage(input.sessionId, 'assistant', answerText, []);
    return {
      sessionId: input.sessionId,
      answer: answerText,
      mode: geminiFallback ? 'gemini' : 'grounded-vault',
      confidenceNote: geminiFallback
        ? 'Answered via Gemini API with strict historical fact-checking guidelines.'
        : 'No direct match found in local vault dossiers; avoiding speculative claims.',
      factsSummary: [],
      disputedOrUnknownNote: 'Ask about a specific event, discovery, ship, or ancient civilization for full archival citations.',
      citations: [],
      suggestedFollowUps: [
        'Why did Titanic sink?',
        'What caused the Bermuda Triangle disappearances?',
        'Was Kumari Kandam a real continent?',
        'What happened to Flight MH370?',
      ],
    };
  }

  const topArticles = scored.slice(0, 3).map((s) => s.article);
  const primary = topArticles[0];
  const secondary = topArticles[1];

  const grounded = buildGroundedAnswer(question, primary, secondary, isFollowUp);
  const geminiText = await tryGeminiGroundedAnswer(question, topArticles, history);

  const finalAnswer = geminiText || grounded.answer;
  const citations: AiCitation[] = topArticles.slice(0, 2).map((a) => ({
    slug: a.slug,
    title: a.title,
    categoryName: a.categoryName,
    historicalDate: a.historicalDate,
    references: a.references,
  }));

  saveAiMessage(
    input.sessionId,
    'assistant',
    finalAnswer,
    citations.map((c) => ({ slug: c.slug, title: c.title }))
  );

  return {
    sessionId: input.sessionId,
    answer: finalAnswer,
    mode: geminiText ? 'gemini' : 'grounded-vault',
    confidenceNote: geminiText
      ? 'Grounded on History Vault AI archival records via Gemini API.'
      : 'Synthesized directly from History Vault AI’s fact-checked SQLite archive & peer-reviewed citations.',
    factsSummary: grounded.factsSummary,
    disputedOrUnknownNote: grounded.disputedOrUnknownNote,
    citations,
    suggestedFollowUps: grounded.suggestedFollowUps,
  };
}
