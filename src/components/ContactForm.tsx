"use client";

import { type FormEvent, type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { EMAIL, LIMITS, type Topic, TOPICS } from "@/contact";
import Stamp from "./Stamp";

/**
 * A conversation rather than a form: one question at a time, each sliding in as the last is
 * answered, with a progress rule above. It ends with a "received" stamp.
 */

type Step = "name" | "email" | "topic" | "message";
const STEPS: Step[] = ["name", "email", "topic", "message"];

type Status = { kind: "asking" } | { kind: "sending" } | { kind: "sent" } | { kind: "failed"; error: string };

export default function ContactForm({ email: fallbackEmail }: { email: string }) {
  const id = useId();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<Topic | null>(null);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // hidden from people; bots fill it
  const [error, setError] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "asking" });
  const startedAt = useRef(0);
  const moved = useRef(false);
  const field = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const firstChip = useRef<HTMLButtonElement>(null);

  const current = STEPS[step];
  const first = name.trim().split(/\s+/)[0];

  // After a move (never on page load), put the cursor in the new question.
  useEffect(() => {
    if (!moved.current) return;
    if (current === "topic") firstChip.current?.focus();
    else field.current?.focus();
  }, [current]);

  function go(to: number) {
    moved.current = true;
    setError("");
    setDirection(to > step ? "forward" : "back");
    setStep(to);
  }

  function check(s: Step): string {
    if (s === "name" && !name.trim()) return "Tell me what to call you.";
    if (s === "email" && !EMAIL.test(email.trim())) return "That doesn't look like an email address yet.";
    if (s === "topic" && !topic) return "Pick the one that fits best.";
    if (s === "message" && message.trim().length < 2) return "Write a line or two first.";
    return "";
  }

  async function send() {
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, message, website, startedAt: startedAt.current }),
      });
      if (res.ok) {
        moved.current = true;
        setStatus({ kind: "sent" });
        return;
      }
      const data = await res.json().catch(() => ({}));
      setStatus({ kind: "failed", error: data.error ?? "The message didn't send." });
    } catch {
      // Either the connection dropped or the answer wasn't readable; say so plainly either way.
      setStatus({ kind: "failed", error: navigator.onLine ? "The message couldn't be sent just now." : "You seem to be offline." });
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const problem = check(current);
    if (problem) {
      setError(problem);
      field.current?.focus();
      return;
    }
    if (step < STEPS.length - 1) go(step + 1);
    else void send();
  }

  function onMessageKey(e: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter makes a new line in a message; Ctrl or Cmd + Enter sends it.
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  }

  if (status.kind === "sent") {
    return (
      <div className="contact-card" role="status">
        <div className="contact-step" data-direction="forward">
          <Stamp>received</Stamp>
          <p className="mt-5 font-display text-2xl font-semibold">Thanks, {first}.</p>
          <p className="mt-2 max-w-[32rem] text-muted">
            Your message is with me, and I&apos;ll write back to <span className="text-foreground">{email.trim()}</span>.
          </p>
        </div>
      </div>
    );
  }

  const sending = status.kind === "sending";
  const questionId = `${id}-question`;
  const errorId = `${id}-error`;

  return (
    <form className="contact-card" onSubmit={onSubmit} onFocusCapture={() => (startedAt.current ||= Date.now())} noValidate>
      <div className="flex min-h-11 items-center justify-between gap-4 font-mono text-xs text-muted">
        <span aria-live="polite">
          Question {step + 1} of {STEPS.length}
        </span>
        {step > 0 && (
          <button type="button" className="ink-link-quiet min-h-11 px-1" onClick={() => go(step - 1)} disabled={sending}>
            Back
          </button>
        )}
      </div>
      <div className="contact-progress" aria-hidden>
        <span style={{ transform: `scaleX(${(step + 1) / STEPS.length})` }} />
      </div>

      {/* Hidden from people and screen readers; a bot that fills it is quietly ignored. */}
      <label className="contact-trap" aria-hidden>
        Website
        <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </label>

      <div key={current} className="contact-step" data-direction={direction}>
        {current === "name" && (
          <>
            <label htmlFor={`${id}-name`} id={questionId} className="contact-question">
              Hi! What&apos;s your name?
            </label>
            <input
              ref={field}
              id={`${id}-name`}
              className="contact-input"
              autoComplete="name"
              maxLength={LIMITS.name}
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={!!error}
              aria-describedby={error ? errorId : undefined}
            />
          </>
        )}

        {current === "email" && (
          <>
            <label htmlFor={`${id}-email`} id={questionId} className="contact-question">
              Nice to meet you, {first}. Where can I write back?
            </label>
            <input
              ref={field}
              id={`${id}-email`}
              className="contact-input"
              type="email"
              inputMode="email"
              autoComplete="email"
              maxLength={LIMITS.email}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!error}
              aria-describedby={error ? errorId : undefined}
            />
          </>
        )}

        {current === "topic" && (
          <fieldset>
            <legend id={questionId} className="contact-question">
              What&apos;s it about?
            </legend>
            <div className="mt-4 flex flex-wrap gap-3">
              {TOPICS.map((t, i) => (
                <button
                  key={t}
                  ref={i === 0 ? firstChip : undefined}
                  type="button"
                  className="contact-chip"
                  aria-pressed={topic === t}
                  onClick={() => {
                    setTopic(t);
                    go(step + 1);
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {current === "message" && (
          <>
            <label htmlFor={`${id}-message`} id={questionId} className="contact-question">
              What would you like to say?
            </label>
            <textarea
              ref={field}
              id={`${id}-message`}
              className="contact-input min-h-36 resize-y"
              maxLength={LIMITS.message}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={onMessageKey}
              aria-invalid={!!error}
              aria-describedby={error ? errorId : undefined}
            />
          </>
        )}
      </div>

      <p id={errorId} className="mt-2 min-h-6 text-sm text-accent" role="alert">
        {error}
      </p>

      {status.kind === "failed" && (
        <p className="mb-3 text-sm" role="alert">
          {status.error} You can also email me at{" "}
          <a className="ink-link" href={`mailto:${fallbackEmail}`}>
            {fallbackEmail}
          </a>
          .
        </p>
      )}

      {current !== "topic" && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="submit" className="btn" disabled={sending}>
            {current === "message" ? (sending ? "Sending…" : "Send") : "Continue"}
          </button>
          <span className="text-sm text-muted">{current === "message" ? "or Ctrl + Enter" : "or press Enter"}</span>
        </div>
      )}
    </form>
  );
}
