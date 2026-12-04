import React, { useState } from 'react';
import {
  AlertCircle,
  Compass,
  Play,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CAREER_MAP, REALM_MAP } from '../data/careerWorldData';
import { CAREER_EXPERIENCES } from '../data/experiencesData';
import { askCareerCompanion } from '../services/aiService';
import type { CompanionMessage, ExplorerJourneyState } from '../types/world';
import { computeDemonstratedSkills, QUALIFICATION_LABELS } from '../utils/worldEngine';

interface CareerCompanionProps {
  state: ExplorerJourneyState;
  onAppendMessages: (msgs: CompanionMessage[]) => void;
  onClearHistory: () => void;
  onStartExperience: (experienceId: string) => void;
}

const STARTER_PROMPTS = [
  'What does a typical day in Medicine or Public Health look like?',
  'Based on my career goal and study time, what should my next learning step be?',
  'How do Arts & Design and Engineering overlap in real projects?',
  'Compare Finance & Economics vs Entrepreneurship for someone who enjoys real puzzles.',
];

export function CareerCompanion({
  state,
  onAppendMessages,
  onClearHistory,
  onStartExperience,
}: CareerCompanionProps) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const demonstrated = computeDemonstratedSkills(state).filter(
    (s) => s.demonstratedScore > 0
  );
  const targetCareer = CAREER_MAP[state.targetCareerId];

  const sendQuestion = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg: CompanionMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    setInput('');
    setIsLoading(true);
    setErrorNotice(null);
    onAppendMessages([userMsg]);

    const res = await askCareerCompanion({
      question: trimmed,
      state,
    });

    if (res.errorNotice) {
      setErrorNotice(res.errorNotice);
    }

    const aiMsg: CompanionMessage = {
      id: `a_${Date.now() + 1}`,
      role: 'assistant',
      content: `${res.reply}\n\nReflective question: ${res.followUpQuestion}`,
      suggestedExperiences: res.suggestedExperiences,
      source: res.source,
      createdAt: new Date().toISOString(),
    };

    onAppendMessages([aiMsg]);
    setIsLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wide text-teal-300">
            Nexora AI Career Companion
          </p>
          <h1 className="mt-1.5 font-['Outfit'] text-3xl font-bold text-white">
            Ask Questions Across Every Career World
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Explore what professionals actually do, evaluate trade-offs, or ask what fits your {state.weeklyStudyHours} hrs/week study plan—personalized strictly from your real journey.
          </p>
        </div>

        {state.companionHistory.length > 0 && (
          <button
            type="button"
            onClick={() => {
              onClearHistory();
              setErrorNotice(null);
            }}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-800 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-rose-500/40 hover:text-rose-200 md:self-auto"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear Conversation</span>
          </button>
        )}
      </section>

      {errorNotice && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/35 bg-amber-500/10 p-3.5 text-xs text-amber-100">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <p>{errorNotice}</p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Context Sidebar */}
        <aside className="space-y-4 rounded-2xl border border-slate-800 bg-[#111827]/95 p-5 lg:col-span-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-300">
            <Compass className="h-4 w-4" />
            <span>Your Exploration Context</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            The companion reads only your real goal, qualification stage, study pace, completed activities, and demonstrated skills—never inventing personality profiles.
          </p>

          <div className="space-y-2.5 border-t border-slate-800 pt-3 text-xs">
            <div>
              <span className="text-slate-400">Explorer:</span>{' '}
              <span className="font-medium text-white">
                {state.name} ({QUALIFICATION_LABELS[state.qualificationLevel]})
              </span>
            </div>
            <div>
              <span className="text-slate-400">Career goal:</span>{' '}
              <span className="text-slate-200">{state.careerGoal}</span>
            </div>
            <div>
              <span className="text-slate-400">Active target & pace:</span>{' '}
              <span className="font-mono text-teal-300">
                {targetCareer?.title ?? 'Exploring'} · {state.weeklyStudyHours} hrs/wk
              </span>
            </div>
            <div>
              <span className="text-slate-400">Worlds explored:</span>{' '}
              <span className="text-slate-200">
                {state.exploredCategories.length > 0
                  ? state.exploredCategories.map((id) => REALM_MAP[id].shortName).join(', ')
                  : 'None yet'}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Activities completed:</span>{' '}
              <span className="font-mono text-teal-300">
                {state.completedExperiences.length}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Demonstrated skills:</span>{' '}
              <span className="text-slate-200">
                {demonstrated.length > 0
                  ? demonstrated.map((s) => `${s.name} (${s.demonstratedScore}%)`).join(', ')
                  : 'Complete any experience to light up skills'}
              </span>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4">
            <p className="mb-2 text-xs font-semibold text-slate-300">Try Asking</p>
            <div className="space-y-2">
              {STARTER_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isLoading}
                  onClick={() => sendQuestion(q)}
                  className="w-full rounded-xl border border-slate-800 bg-[#090D16] px-3 py-2.5 text-left text-xs leading-relaxed text-slate-200 transition-colors hover:border-teal-400/50 hover:text-white disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Conversation Canvas */}
        <section className="flex min-h-[520px] flex-col justify-between rounded-2xl border border-slate-800 bg-[#0F1624] p-5 lg:col-span-8">
          <div className="flex-1 space-y-4 overflow-y-auto pr-1">
            {state.companionHistory.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                <Sparkles className="h-8 w-8 text-teal-300" />
                <h2 className="mt-3 font-['Outfit'] text-lg font-semibold text-white">
                  Start a Career Exploration Conversation
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-slate-400">
                  Ask about any profession—from medicine, law, and teaching to design, finance, or science—or pick a starter prompt on the left.
                </p>
              </div>
            ) : (
              state.companionHistory.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                        isUser
                          ? 'bg-teal-400 text-slate-950 font-medium'
                          : 'border border-slate-800 bg-[#111827] text-slate-100'
                      }`}
                    >
                      {msg.content}
                    </div>

                    {!isUser && msg.source && (
                      <span className="mt-1 font-mono text-[11px] text-slate-500">
                        {msg.source === 'gemini'
                          ? 'AI-Generated Guidance (Gemini)'
                          : 'Offline Structured Companion'}
                      </span>
                    )}

                    {!isUser &&
                      msg.suggestedExperiences &&
                      msg.suggestedExperiences.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {msg.suggestedExperiences.map((expId) => {
                            const exp = CAREER_EXPERIENCES.find((e) => e.id === expId);
                            if (!exp) return null;
                            return (
                              <button
                                key={expId}
                                type="button"
                                onClick={() => onStartExperience(exp.id)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-teal-400/40 bg-teal-400/10 px-3 py-1.5 text-xs font-medium text-teal-200 transition-colors hover:bg-teal-400 hover:text-slate-950"
                              >
                                <Play className="h-3 w-3 fill-current" />
                                <span>Try: {exp.roleTitle}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                  </div>
                );
              })
            )}

            {isLoading && (
              <div className="max-w-md animate-pulse space-y-2 rounded-2xl border border-slate-800 bg-[#111827] p-4">
                <div className="h-3.5 w-32 rounded bg-slate-800" />
                <div className="h-3.5 w-full rounded bg-slate-800/70" />
                <div className="h-3.5 w-4/5 rounded bg-slate-800/70" />
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-4 flex items-center gap-2 border-t border-slate-800 pt-4"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={800}
              disabled={isLoading}
              placeholder="Ask about any career field, skill gap, or study plan..."
              aria-label="Ask AI Career Companion"
              className="flex-1 rounded-xl border border-slate-700 bg-[#090D16] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || input.trim().length < 2}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>Ask</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
