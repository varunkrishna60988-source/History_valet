import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  PlusCircle,
  Send,
  Sparkles,
} from 'lucide-react';
import { askHistoryAi } from '../api/client';
import type { AiCitation } from '../types/history';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  factsSummary?: string[];
  disputedOrUnknownNote?: string;
  citations?: AiCitation[];
  suggestedFollowUps?: string[];
  confidenceNote?: string;
}

const STARTER_QUESTIONS = [
  'Why did Titanic sink?',
  'What caused the Bermuda Triangle disappearances?',
  'Was Kumari Kandam a real continent?',
  'Where is the Titanic wreck located?',
  'What happened to Flight MH370?',
  'How was Pompeii destroyed?',
  'What did the 2024 Stonehenge Altar Stone study discover?',
  'Is Atlantis considered real history or mythology?',
];

export const AskAiPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sessionId, setSessionId] = useState(() => `hv-${Date.now()}`);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const initialQueryHandledRef = useRef<string | null>(null);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await askHistoryAi({
        sessionId,
        question: trimmed,
        history: nextHistory,
      });

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.answer,
        factsSummary: res.factsSummary,
        disputedOrUnknownNote: res.disputedOrUnknownNote,
        citations: res.citations,
        suggestedFollowUps: res.suggestedFollowUps,
        confidenceNote: res.confidenceNote,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reach Ask History AI.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const q = searchParams.get('q');
    if (q && initialQueryHandledRef.current !== q) {
      initialQueryHandledRef.current = q;
      sendQuestion(q);
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const startNewThread = () => {
    setSessionId(`hv-${Date.now()}`);
    setMessages([]);
    setError(null);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#C9A24D]/20 pb-6 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono-archival uppercase tracking-[0.2em] text-[#C9A24D]">
            <Sparkles className="w-4 h-4" />
            <span>Interactive Historical Research Assistant</span>
          </div>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#F3EFE6] mt-1">
            Ask History AI
          </h1>
          <p className="text-sm text-[#B8B2A6] mt-1">
            Ask questions and follow-ups grounded in verified archives—clearly separating proven
            facts from myths and unknowns.
          </p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={startNewThread}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#131D31] hover:bg-[#1B2A46] border border-[#C9A24D]/35 text-xs font-semibold text-[#DDB967] cursor-pointer shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Conversation</span>
          </button>
        )}
      </div>

      {/* Chat Viewport */}
      <div className="rounded-2xl border border-[#C9A24D]/22 bg-[#0B111E] overflow-hidden flex flex-col min-h-[540px]">
        <div className="flex-1 p-5 sm:p-6 space-y-6 overflow-y-auto max-h-[640px]">
          {messages.length === 0 && (
            <div className="py-8 space-y-6">
              <div className="text-center max-w-xl mx-auto space-y-2">
                <h2 className="font-serif-display text-2xl font-semibold text-[#F3EFE6]">
                  Welcome to the Historical Research Desk
                </h2>
                <p className="text-sm text-[#969EB0]">
                  Select a starter inquiry below or ask any question about maritime disasters,
                  ancient civilizations, unexplained disappearances, or archaeological breakthroughs.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-3xl mx-auto">
                {STARTER_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendQuestion(q)}
                    className="text-left px-4 py-3 rounded-xl bg-[#07090E]/80 hover:bg-[#131D31] border border-white/10 hover:border-[#C9A24D]/50 text-xs sm:text-sm text-[#F3EFE6] transition-all cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'user' ? (
                <div className="max-w-xl rounded-2xl rounded-br-sm bg-[#C9A24D] text-[#07090E] px-4 py-3 text-sm font-medium shadow">
                  {msg.content}
                </div>
              ) : (
                <div className="max-w-3xl w-full rounded-2xl rounded-bl-sm bg-[#07090E]/85 border border-[#C9A24D]/25 p-5 space-y-4 shadow-lg">
                  <div className="flex items-center justify-between gap-2 border-b border-white/8 pb-2.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-archival uppercase tracking-widest text-[#C9A24D]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>History Vault AI</span>
                    </span>
                    {msg.confidenceNote && (
                      <span className="text-[10px] font-mono-archival text-[#7D8596] text-right">
                        {msg.confidenceNote}
                      </span>
                    )}
                  </div>

                  {/* Formatted answer blocks */}
                  <div className="space-y-3 text-sm sm:text-[15px] text-[#E6E0D4] leading-relaxed">
                    {renderFormattedContent(msg.content)}
                  </div>

                  {/* Quick Fact & Disputed/Unknown Callouts */}
                  {msg.factsSummary && msg.factsSummary.length > 0 && (
                    <div className="rounded-lg border border-[#3E8E68]/35 bg-[#0B1A16] p-3.5 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono-archival uppercase tracking-wider text-[#62C595]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verified Facts Highlight</span>
                      </div>
                      <ul className="text-xs text-[#D5CFC2] space-y-1">
                        {msg.factsSummary.map((f, idx) => (
                          <li key={idx}>• {f}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {msg.disputedOrUnknownNote && (
                    <div className="rounded-lg border border-[#C88A36]/35 bg-[#1B1309] p-3 text-xs text-[#E8D5BA] flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-[#E5A952] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-[#E5A952]">Fact-Check / Unknown Note: </span>
                        {msg.disputedOrUnknownNote}
                      </div>
                    </div>
                  )}

                  {/* Source Dossiers & External References */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="pt-2 border-t border-white/8 space-y-2">
                      <div className="text-[10px] font-mono-archival uppercase tracking-widest text-[#8D95A5]">
                        Referenced Vault Dossiers & Sources
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {msg.citations.map((cit) => (
                          <Link
                            key={cit.slug}
                            to={`/article/${cit.slug}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#131D31] hover:bg-[#1B2A46] border border-[#C9A24D]/30 text-xs text-[#DDB967] transition-colors"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>{cit.title}</span>
                          </Link>
                        ))}
                        {msg.citations.flatMap((c) => c.references).slice(0, 3).map((ref, idx) => (
                          <a
                            key={idx}
                            href={ref.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0D1424] hover:border-[#C9A24D]/40 border border-white/10 text-[11px] text-[#B8B2A6] transition-colors"
                          >
                            <span>{ref.publisher}</span>
                            <ExternalLink className="w-3 h-3 text-[#C9A24D]" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Suggested Follow-Ups */}
                  {msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                    <div className="pt-1 flex flex-wrap gap-2">
                      {msg.suggestedFollowUps.map((fup) => (
                        <button
                          key={fup}
                          type="button"
                          onClick={() => sendQuestion(fup)}
                          className="text-[11px] px-2.5 py-1 rounded-full bg-[#10192B] hover:bg-[#1B2A46] border border-white/10 text-[#B8B2A6] hover:text-[#F3EFE6] transition-colors cursor-pointer"
                        >
                          ↳ {fup}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-xl bg-[#07090E]/85 border border-[#C9A24D]/25 px-4 py-3 text-xs font-mono-archival text-[#C9A24D] animate-pulse">
                Consulting historical archives and verifying citations...
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-500/40 bg-red-950/30 px-4 py-3 text-xs text-red-200">
              {error}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="border-t border-[#C9A24D]/20 bg-[#07090E] p-4 flex gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a historical question or follow up (e.g., Where is it located?)"
            disabled={loading}
            className="flex-1 rounded-xl bg-[#0D1424] border border-white/15 px-4 py-3 text-sm text-[#F3EFE6] placeholder-[#7D8596] focus:outline-none focus:border-[#C9A24D]/60"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C9A24D] hover:bg-[#DDB967] disabled:opacity-45 text-[#07090E] font-semibold text-sm transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
};

function renderFormattedContent(text: string): React.ReactNode {
  const blocks = text.split(/\n\n+/);
  return blocks.map((block, idx) => {
    const lines = block.split('\n');
    const isList = lines.every((l) => l.trim().startsWith('- ') || l.trim() === '' || l.startsWith('**'));
    if (isList && lines.some((l) => l.trim().startsWith('- '))) {
      return (
        <div key={idx} className="space-y-1.5">
          {lines.map((line, li) => {
            const trimmed = line.trim();
            if (!trimmed) return null;
            if (trimmed.startsWith('- ')) {
              return (
                <div key={li} className="flex items-start gap-2 pl-1">
                  <span className="text-[#C9A24D] mt-0.5">•</span>
                  <span>{renderInlineBold(trimmed.slice(2))}</span>
                </div>
              );
            }
            return <div key={li}>{renderInlineBold(trimmed)}</div>;
          })}
        </div>
      );
    }
    return <p key={idx}>{renderInlineBold(block)}</p>;
  });
}

function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-[#F3EFE6]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={i} className="italic text-[#DDB967]">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}
