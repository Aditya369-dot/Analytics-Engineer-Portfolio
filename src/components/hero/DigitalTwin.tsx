"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { DigitalTwinComposer } from "@/components/hero/DigitalTwinComposer";
import {
  suggestedTwinQuestions,
} from "@/data/digital-twin-chat";
import { askDigitalTwin, TwinChatClientError } from "@/lib/twin-chat-client";
import type { TwinSpeechController } from "@/hooks/useTwinSpeech";
import type { DigitalTwinNarration as DigitalTwinNarrationState } from "@/types/digital-twin-chat";
import type { KnowledgeItemId } from "@/data/knowledge";

const initialGreeting = "Hey there, good to see you here. Ask me about SnapDispatch, AtlasOps or what a forward deployed engineer does.";

type TwinMessage =
  | { role: "user"; id: string; content: string }
  | ({ role: "twin" } & DigitalTwinNarrationState);

type TwinUpdate = Partial<Omit<DigitalTwinNarrationState, "id">> | ((current: DigitalTwinNarrationState) => Partial<DigitalTwinNarrationState>);

export type DigitalTwinProps = {
  className?: string;
  onGraphResponse?: (
    nodeIds: readonly KnowledgeItemId[],
    relatedNodeIds: readonly KnowledgeItemId[],
    requestId: number,
  ) => void;
  onQuestionStart?: (requestId: number) => void;
  speech: TwinSpeechController;
};

export function DigitalTwin({ className = "", onGraphResponse, onQuestionStart, speech }: DigitalTwinProps) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<readonly TwinMessage[]>([
    { role: "twin", id: "initial-greeting", content: initialGreeting, sources: [], status: "complete" },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const hasAsked = messages.some((message) => message.role === "user");

  const updateTwin = (id: string, update: TwinUpdate) => {
    setMessages((current) => current.map((message) => {
      if (message.role !== "twin" || message.id !== id) return message;
      const patch = typeof update === "function" ? update(message) : update;
      return { ...message, ...patch };
    }));
  };

  // Keep the newest message in view while it streams, unless the visitor scrolled up to read.
  useLayoutEffect(() => {
    const list = scrollRef.current;
    if (list && stickToBottom.current) list.scrollTop = list.scrollHeight;
  }, [messages]);
  const [isLoading, setIsLoading] = useState(false);
  const requestCounter = useRef(0);
  const greetingAttempted = useRef(false);
  const greetingPending = useRef(true);
  const { speak, stopSpeech, unlock } = speech;

  useEffect(() => {
    let disposed = false;

    const removeInteractionListeners = () => {
      window.removeEventListener("pointerdown", playDeferredGreeting);
      window.removeEventListener("keydown", playDeferredGreeting);
    };
    const playDeferredGreeting = () => {
      if (disposed || !greetingPending.current) return;
      greetingPending.current = false;
      removeInteractionListeners();
      void speak(initialGreeting);
    };
    const attemptGreeting = async () => {
      window.addEventListener("pointerdown", playDeferredGreeting);
      window.addEventListener("keydown", playDeferredGreeting);
      if (!greetingAttempted.current) {
        greetingAttempted.current = true;
        const started = await speak(initialGreeting);
        if (started) {
          greetingPending.current = false;
          removeInteractionListeners();
        }
      }
    };

    void attemptGreeting();
    return () => {
      disposed = true;
      removeInteractionListeners();
    };
  }, [speak]);

  const submitQuestion = async (nextQuestion = question) => {
    const normalizedQuestion = nextQuestion.trim();
    if (!normalizedQuestion || isLoading) return;

    greetingPending.current = false;
    const requestId = ++requestCounter.current;
    const narrationId = `narration-${requestId}`;
    let answerText = "";
    stopSpeech();
    void unlock();
    setQuestion("");
    setIsLoading(true);
    stickToBottom.current = true;
    setMessages((current) => [
      ...current,
      { role: "user", id: `question-${requestId}`, content: normalizedQuestion },
      { role: "twin", id: narrationId, content: "", sources: [], status: "streaming" },
    ]);
    onQuestionStart?.(requestId);

    try {
      await askDigitalTwin(normalizedQuestion, {
        onMetadata: (metadata) => {
          if (requestCounter.current !== requestId) return;
          updateTwin(narrationId, { sources: metadata.sources });
          onGraphResponse?.(metadata.graphNodeIds, metadata.relatedGraphNodeIds, requestId);
        },
        onDelta: (text) => {
          if (requestCounter.current !== requestId) return;
          answerText += text;
          updateTwin(narrationId, (current) => ({ content: current.content + text }));
        },
      });
      if (requestCounter.current === requestId && answerText.trim()) void speak(answerText);
    } catch (error) {
      const errorMessage = error instanceof TwinChatClientError && error.code === "rate_limit"
        ? "The question limit was reached. Please wait a moment before trying again."
        : error instanceof TwinChatClientError && error.code === "not_configured"
          ? "The AI answer service is not configured yet."
          : "The AI answer service is temporarily unavailable. Please try again.";

      updateTwin(narrationId, (current) => ({
        content: current.content ? `${current.content} The answer stream was interrupted.` : errorMessage,
        status: "error",
      }));
    } finally {
      if (requestCounter.current === requestId) {
        setIsLoading(false);
        updateTwin(narrationId, (current) => (current.status === "streaming" ? { status: "complete" } : {}));
      }
    }
  };

  const clearConversation = () => {
    requestCounter.current += 1;
    stopSpeech();
    setMessages([]);
    setQuestion("");
    setIsLoading(false);
    onQuestionStart?.(requestCounter.current);
  };

  return (
    <section
      className={`twin-shell relative isolate flex flex-col overflow-hidden rounded-[var(--radius-panel)] border border-panel-border/80 bg-panel-muted ${className}`}
      aria-label="Digital twin chat"
    >
      <header className="flex items-center gap-3 border-b border-panel-border/60 px-3 py-2.5">
        <span className="relative block size-9 shrink-0 overflow-hidden rounded-full ring-1 ring-accent-violet/60 ring-offset-2 ring-offset-background shadow-[0_0_16px_rgba(139,92,246,.35)]">
          <Image
            src="/assets/digital-twin/aditya-avatar.png"
            alt="Stylized avatar of Aditya used for the digital twin"
            width={72}
            height={72}
            className="size-full scale-[1.35] object-cover object-[50%_38%]"
          />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-foreground">Ask my digital twin</p>
          <p className="flex items-center gap-1.5 text-[0.625rem] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-status shadow-[0_0_8px_var(--color-status)]" aria-hidden="true" />
            Answers only from curated portfolio sources
          </p>
        </div>
        {hasAsked && (
          <button
            type="button"
            className="min-h-8 rounded-md px-2 font-display text-[0.5625rem] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-cyan"
            onClick={clearConversation}
          >
            Clear
          </button>
        )}
      </header>

      <div
        ref={scrollRef}
        className="twin-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3"
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
        aria-label="Conversation"
        tabIndex={0}
        onScroll={(event) => {
          const list = event.currentTarget;
          stickToBottom.current = list.scrollHeight - list.scrollTop - list.clientHeight < 32;
        }}
      >
        <ol className="grid gap-2.5">
          {messages.map((message) => (
            <li key={message.id} className={message.role === "user" ? "flex justify-end" : "flex"}>
              {message.role === "user" ? (
                <p className="max-w-[88%] whitespace-pre-wrap break-words rounded-xl rounded-br-sm border border-accent-violet/40 bg-accent-violet/15 px-3 py-2 text-xs leading-5 text-foreground">
                  <span className="sr-only">You asked: </span>{message.content}
                </p>
              ) : (
                <div className="max-w-[94%] rounded-xl rounded-bl-sm border border-panel-border/70 bg-background/80 px-3 py-2.5" aria-busy={message.status === "streaming"}>
                  <p className="font-display text-[0.5rem] uppercase tracking-[0.16em] text-accent-cyan">
                    Digital twin / {message.status === "streaming" ? "answering" : message.status === "error" ? "notice" : "grounded response"}
                  </p>
                  <p className="mt-1.5 whitespace-pre-wrap break-words text-xs leading-5 text-foreground">
                    {message.content || "Retrieving portfolio evidence…"}
                  </p>
                  {message.sources.length > 0 && (
                    <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Sources">
                      {message.sources.slice(0, 3).map((source) => (
                        <li key={source.id} className="rounded-full border border-accent-violet/35 bg-accent-violet/10 px-2 py-0.5 text-[0.5625rem] text-muted-foreground">
                          {source.title}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </li>
          ))}
        </ol>

        {!hasAsked && (
          <div className="mt-3 grid gap-1.5" aria-label="Suggested questions">
            {suggestedTwinQuestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className="min-h-9 rounded-lg border border-panel-border/90 bg-background-elevated/70 px-2.5 py-1.5 text-left text-[0.6875rem] leading-4 text-muted-foreground transition-colors hover:border-accent-violet/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-cyan"
                onClick={() => submitQuestion(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>

      <DigitalTwinComposer
        value={question}
        isLoading={isLoading}
        onChange={setQuestion}
        onSubmit={() => submitQuestion()}
      />
    </section>
  );
}
