"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Send } from "lucide-react";
import { btnPrimary } from "./styles";

export type ReplyState = { ok?: boolean; error?: string } | null;

/** Message box for a ticket conversation. Ctrl/⌘ + Enter sends. Clears itself after sending. */
export function TicketReply({
  action,
  ticketId,
  placeholder = "Write a message…",
  disabledText,
}: {
  action: (prev: ReplyState, fd: FormData) => Promise<ReplyState>;
  ticketId: number;
  placeholder?: string;
  disabledText?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) form.current?.reset();
  }, [state]);
  if (disabledText) return <p className="border-t border-line p-4 text-center text-sm text-muted">{disabledText}</p>;
  return (
    <form ref={form} action={formAction} className="border-t border-line p-3 sm:p-4">
      <input type="hidden" name="ticket_id" value={ticketId} />
      <div className="flex items-end gap-2">
        <textarea
          name="body"
          required
          rows={2}
          maxLength={4000}
          placeholder={placeholder}
          className="input min-h-[2.75rem] flex-1 resize-y"
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              form.current?.requestSubmit();
            }
          }}
        />
        <button disabled={pending} className={`${btnPrimary} h-11 shrink-0`} aria-label="Send message">
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          <span className="hidden sm:inline">Send</span>
        </button>
      </div>
      {state?.error && <p className="mt-2 text-sm text-red-400">{state.error}</p>}
      <p className="mt-1.5 text-[11px] text-muted">Ctrl + Enter to send</p>
    </form>
  );
}

/** Re-fetches the page every few seconds while it's visible, so new replies show up like a chat. */
export function AutoRefresh({ seconds = 10 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible" && !document.activeElement?.matches("textarea, input, select")) router.refresh();
    }, seconds * 1000);
    return () => clearInterval(id);
  }, [router, seconds]);
  return null;
}
