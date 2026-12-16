"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { ArrowRightIcon, XIcon } from "@/components/ui/icons";
import { ASSISTANT_COPY } from "@/modules/assistant/domain";
import { AUDIENCES } from "@/modules/enquiries/validation";

const STARTER_PROMPTS = [
  "Offices for lease in Gurugram",
  "Pre-leased buildings for sale",
  "How does an owner MOU work?",
] as const;

const FALLBACK_WHATSAPP_URL =
  "https://wa.me/?text=Hi%20Assets%20Xperts%2C%20I%20found%20you%20on%20your%20website%20and%20would%20like%20to%20talk%20about%20commercial%20space.";

type SourceLink = { title: string; url: string; asOfDate?: string | null };

type ChatTurn = {
  id: string;
  role: "user" | "assistant";
  text: string;
  sources?: SourceLink[];
  showHandoff?: boolean;
  feedback?: boolean;
};

export function FloatingAssistantControl({ whatsappHref }: { whatsappHref: string | null }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([
    { id: "greeting", role: "assistant", text: ASSISTANT_COPY.greeting },
  ]);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatOpen) setTimeout(() => inputRef.current?.focus(), 100);
  }, [chatOpen]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [turns, loading]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setChatOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function askQuestion(question: string) {
    const clean = question.trim();
    if (!clean || loading) return;
    setInput("");
    setTurns((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", text: clean }]);
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, message: clean }),
      });
      const data = (await res.json()) as {
        sessionId?: string;
        messageId?: string;
        answer?: string;
        sources?: SourceLink[];
        showHandoff?: boolean;
        error?: string;
      };
      if (data.sessionId) setSessionId(data.sessionId);
      setTurns((prev) => [
        ...prev,
        {
          id: data.messageId ?? `b-${Date.now()}`,
          role: "assistant",
          text: data.answer ?? data.error ?? ASSISTANT_COPY.unknown,
          sources: data.sources,
          showHandoff: data.showHandoff ?? true,
        },
      ]);
    } catch {
      setTurns((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          text: "Unable to reach the assistant right now. Please contact our team directly.",
          showHandoff: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function sendFeedback(turnId: string, helpful: boolean) {
    setTurns((prev) => prev.map((t) => (t.id === turnId ? { ...t, feedback: helpful } : t)));
    await fetch("/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messageId: turnId, helpful }),
    }).catch(() => {});
  }

  return (
    <div className="fixed right-5 bottom-5 z-40 flex flex-col items-end gap-3">
      {chatOpen && (
        <aside
          aria-label="Assets Xperts assistant"
          className="border-line bg-paper rise flex h-[min(560px,78dvh)] w-[min(410px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border shadow-2xl"
        >
          <div className="bg-ink flex items-center justify-between gap-3 px-5 py-4 text-white">
            <div>
              <p className="text-sm font-semibold">Assets Xperts Assistant</p>
              <p className="mt-0.5 text-xs text-white/70">
                Answers from active buildings and verified FAQs
              </p>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              aria-label="Close assistant"
              className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white"
            >
              <XIcon className="size-4" />
            </button>
          </div>

          <div ref={listRef} className="bg-sand flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {turns.length === 1 && (
              <div className="space-y-2.5">
                <div>
                  <p className="text-muted mb-1.5 text-xs font-medium">I am a…</p>
                  <div className="flex flex-wrap gap-1.5">
                    {AUDIENCES.map(([, label]) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() =>
                          void askQuestion(`I am a ${label}. What can you help me with?`)
                        }
                        className="border-line bg-paper text-ink hover:border-teal hover:text-teal cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void askQuestion(prompt)}
                      className="border-line bg-paper text-ink hover:border-teal hover:text-teal cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {turns.map((turn) => (
              <div
                key={turn.id}
                className={
                  turn.role === "user"
                    ? "bg-teal ml-auto max-w-[85%] rounded-2xl rounded-br-sm px-3.5 py-2.5 text-white"
                    : "border-line bg-paper mr-auto max-w-[92%] rounded-2xl rounded-bl-sm border p-3.5"
                }
              >
                <p className="whitespace-pre-line leading-relaxed">{turn.text}</p>
                {turn.sources && turn.sources.length > 0 && (
                  <div className="border-line mt-2.5 flex flex-wrap gap-1.5 border-t pt-2">
                    {turn.sources.map((src) => (
                      <Link
                        key={`${turn.id}-${src.url}-${src.title}`}
                        href={src.url}
                        className="bg-sand text-teal hover:bg-stone inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium"
                      >
                        {src.title}
                        {src.asOfDate ? ` · ${src.asOfDate}` : ""}
                      </Link>
                    ))}
                  </div>
                )}
                {turn.role === "assistant" && turn.id !== "greeting" && (
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-muted">Helpful?</span>
                      <button
                        type="button"
                        onClick={() => sendFeedback(turn.id, true)}
                        className={`cursor-pointer rounded px-2 py-0.5 ${turn.feedback === true ? "bg-teal text-white" : "bg-sand text-ink"}`}
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => sendFeedback(turn.id, false)}
                        className={`cursor-pointer rounded px-2 py-0.5 ${turn.feedback === false ? "bg-ink text-white" : "bg-sand text-ink"}`}
                      >
                        No
                      </button>
                    </div>
                    {turn.showHandoff && (
                      <Link href="/contact" className="text-teal font-semibold underline">
                        Speak to our team
                      </Link>
                    )}
                  </div>
                )}
              </div>
            ))}
            {loading && <p className="text-muted text-xs">Checking listings and approved docs…</p>}
          </div>

          <div className="border-line bg-paper border-t px-4 pt-2 pb-3">
            <p className="text-muted mb-2 text-xs">{ASSISTANT_COPY.disclaimer}</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void askQuestion(input);
              }}
              className="flex gap-2"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about space, locations, or MOU…"
                aria-label="Ask the assistant"
                className="field mt-0 flex-1"
                maxLength={500}
              />
              <button type="submit" disabled={loading} className="btn btn-primary shrink-0 px-4">
                <span>Ask</span>
                <ArrowRightIcon className="size-4" />
              </button>
            </form>
          </div>
        </aside>
      )}

      {menuOpen && !chatOpen && (
        <div className="border-line bg-paper rise flex min-w-56 flex-col gap-2 rounded-2xl border p-2.5 shadow-2xl">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setChatOpen(true);
            }}
            className="btn btn-quiet w-full justify-between"
          >
            <span>Chat with assistant</span>
            <ArrowRightIcon className="size-4" />
          </button>
          <a
            href={whatsappHref || FALLBACK_WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            onClick={() => setMenuOpen(false)}
            className="btn btn-primary w-full justify-between"
          >
            <span>Chat on WhatsApp</span>
            <ArrowRightIcon className="size-4" />
          </a>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          if (chatOpen) setChatOpen(false);
          else setMenuOpen((v) => !v);
        }}
        aria-expanded={menuOpen || chatOpen}
        aria-label="Open chat or WhatsApp menu"
        className="bg-teal hover:bg-teal-dark inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-white shadow-lg transition-colors"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        {/* <span className="hidden sm:inline">Ask or WhatsApp</span> */}
      </button>
    </div>
  );
}
