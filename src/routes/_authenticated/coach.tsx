import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import {
  ArrowLeft,
  Loader2,
  Menu,
  MessageSquarePlus,
  Send,
  Sparkles,
  Trash2,
  Leaf,
} from "lucide-react";

import { Route as AuthedRoute } from "./route";
import { useGamification } from "@/features/gamification/useGamification";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  threadsQueryOptions,
  messagesQueryOptions,
  useCreateThread,
  useDeleteThread,
  type CoachThread,
} from "@/features/coach/queries";
import { sendCoachMessage } from "@/lib/ai-coach.functions";
import { submitAiFeedback } from "@/lib/ai-feedback.functions";
import {
  applyReminderAction,
  proposeReminderAction,
  type ReminderAction,
} from "@/lib/reminder-actions.server";
import { describeAiActionError } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/coach")({
  head: () => ({
    meta: [{ title: "AI Coach — NutriAI" }, { name: "robots", content: "noindex" }],
  }),
  component: CoachPage,
});

const SUGGESTED = [
  "What should I eat for dinner tonight?",
  "Am I hitting my protein target this week?",
  "Design a 20-min home workout for tomorrow",
  "I'm feeling low-energy — what should I adjust?",
];

function CoachPage() {
  const { userId } = AuthedRoute.useRouteContext();
  const qc = useQueryClient();
  const threadsQ = useQuery(threadsQueryOptions(userId));
  const createThread = useCreateThread(userId);
  const deleteThread = useDeleteThread(userId);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<CoachThread | null>(null);
  const [listOpen, setListOpen] = useState(false);
  useCoachViewportHeight();

  // Auto-select first thread
  useEffect(() => {
    if (!activeId && threadsQ.data && threadsQ.data.length > 0) {
      setActiveId(threadsQ.data[0].id);
    }
  }, [threadsQ.data, activeId]);

  async function handleNewThread() {
    const t = await createThread.mutateAsync(undefined);
    setActiveId(t.id);
  }

  async function handleDelete(t: CoachThread) {
    await deleteThread.mutateAsync(t.id);
    if (activeId === t.id) setActiveId(null);
    setConfirmDelete(null);
    toast.success("Conversation deleted");
  }

  const threadList = (onPick?: () => void) => (
    <div className="space-y-1">
      {threadsQ.data?.length === 0 && (
        <p className="px-2 py-3 text-sm text-muted-foreground">No conversations yet.</p>
      )}
      {threadsQ.data?.map((t) => (
        <div
          key={t.id}
          className={`group flex items-center gap-1 rounded-2xl  text-sm transition-organic ${
            activeId === t.id ? "bg-secondary text-foreground" : "hover:bg-secondary/50"
          }`}
        >
          <button
            onClick={() => {
              setActiveId(t.id);
              onPick?.();
            }}
            className="min-w-0 flex-1 text-left"
          >
            <p className="truncate font-medium">{t.title}</p>
            {t.last_message_preview && (
              <p className="truncate text-xs text-muted-foreground">{t.last_message_preview}</p>
            )}
          </button>
          <button
            onClick={() => setConfirmDelete(t)}
            className="opacity-100 rounded-lg p-1 hover:bg-destructive/10 hover:text-destructive focus-visible:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100"
            aria-label="Delete conversation"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );

  return (
    <div className="coach-page flex flex-col overflow-hidden bg-background">
      <div className="safe-top sticky top-0 z-30 shrink-0 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-1">
            <Link to="/dashboard" className="flex items-center gap-2 text-foreground">
              <Button variant="ghost" size="sm" className="rounded-full">
                <ArrowLeft className="h-4 w-4" />
                <span className="ml-1 hidden sm:inline">Dashboard</span>
              </Button>
            </Link>
            <Sheet open={listOpen} onOpenChange={setListOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-full lg:hidden"
                  aria-label="Conversations"
                >
                  <Menu className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="safe-top w-[85%] max-w-sm p-3">
                <SheetTitle className="px-2 py-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Conversations
                </SheetTitle>
                <SheetDescription className="sr-only">Switch between your chats</SheetDescription>
                <div className="mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto [&_button.min-w-0]:px-3 [&_button.min-w-0]:py-2">
                  {threadList(() => setListOpen(false))}
                </div>
              </SheetContent>
            </Sheet>
          </div>
          <div className="flex items-center gap-2 text-foreground">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Leaf className="h-4 w-4" />
            </span>
            <h1 className="font-display text-lg">AI Coach</h1>
          </div>
          <Button
            size="sm"
            className="rounded-full"
            onClick={handleNewThread}
            disabled={createThread.isPending}
          >
            {createThread.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <MessageSquarePlus className="h-4 w-4" />
            )}
            <span className="ml-1 hidden sm:inline">New chat</span>
          </Button>
        </div>
      </div>

      <div className="grid min-h-0 w-full flex-1 grid-cols-1 lg:grid-cols-[280px_1fr]">
        {/* Sidebar */}
        <aside className="hidden min-h-0 flex-col border-r border-border/60 p-3 lg:flex">
          <p className="px-2 py-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Conversations
          </p>
          <ScrollArea className="mt-2 min-h-0 flex-1">{threadList()}</ScrollArea>
        </aside>

        {/* Main */}
        <section className="flex min-h-0 min-w-0 flex-col">
          {activeId ? (
            <ChatPanel
              key={activeId}
              threadId={activeId}
              userId={userId}
              onDeleted={() => setActiveId(null)}
            />
          ) : (
            <EmptyState onStart={handleNewThread} loading={createThread.isPending} />
          )}
        </section>
      </div>

      <Dialog open={!!confirmDelete} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete conversation?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This will permanently remove "{confirmDelete?.title}" and all its messages.
          </p>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => confirmDelete && handleDelete(confirmDelete)}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EmptyState({ onStart, loading }: { onStart: () => void; loading: boolean }) {
  return (
    <Card className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-3xl border-dashed border-border/70 bg-card/50 p-8 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/15">
        <Sparkles className="h-6 w-6 text-accent" />
      </div>
      <h2 className="mt-4 font-display text-2xl">Meet your AI coach</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        Ask anything about your nutrition, workouts, or wellbeing. Your coach knows your profile,
        goals, and recent activity.
      </p>
      <Button size="lg" className="mt-6 rounded-full" onClick={onStart} disabled={loading}>
        {loading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <MessageSquarePlus className="mr-2 h-4 w-4" />
        )}
        Start a conversation
      </Button>
    </Card>
  );
}

function ChatPanel({
  threadId,
  userId,
  onDeleted,
}: {
  threadId: string;
  userId: string;
  onDeleted: () => void;
}) {
  const qc = useQueryClient();
  const messagesQ = useQuery(messagesQueryOptions(threadId));
  const send = useServerFn(sendCoachMessage);
  const proposeReminder = useServerFn(proposeReminderAction);
  const applyReminder = useServerFn(applyReminderAction);
  const { track } = useGamification(userId);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [pendingReminderAction, setPendingReminderAction] = useState<{
    action: ReminderAction;
    confirmation: string;
    preview: string | null;
  } | null>(null);
  const sendInFlightRef = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messagesQ.data, sending]);

  const messages = messagesQ.data ?? [];
  const isEmpty = messages.length === 0;

  async function handleSend(text?: string) {
    const content = (text ?? input).trim();
    if (!content || sendInFlightRef.current) return;
    sendInFlightRef.current = true;
    setInput("");
    setSending(true);
    if (pendingReminderAction && isReminderConfirmation(content)) {
      try {
        await applyReminder({ data: { action: pendingReminderAction.action } });
        toast.success("Reminder updated");
        setPendingReminderAction(null);
        await qc.invalidateQueries({ queryKey: ["reminders", userId] });
      } catch (error) {
        toast.error(describeAiActionError(error, "Could not apply reminder action."));
      } finally {
        sendInFlightRef.current = false;
        setSending(false);
      }
      return;
    }

    try {
      const proposal = await proposeReminder({ data: { message: content } });
      if (proposal.action && proposal.confirmation) {
        setPendingReminderAction({
          action: proposal.action,
          confirmation: proposal.confirmation,
          preview: proposal.preview,
        });
        sendInFlightRef.current = false;
        setSending(false);
        return;
      }
    } catch (error) {
      toast.error(describeAiActionError(error, "Could not prepare that reminder action."));
      sendInFlightRef.current = false;
      setSending(false);
      return;
    }

    // Optimistic append
    qc.setQueryData(["coach-messages", threadId], (old: unknown) => {
      const list = Array.isArray(old) ? old : [];
      return [
        ...list,
        {
          id: `tmp-${Date.now()}`,
          thread_id: threadId,
          user_id: userId,
          role: "user",
          content,
          created_at: new Date().toISOString(),
          model: null,
          tokens_in: null,
          tokens_out: null,
        },
      ];
    });
    try {
      const result = await send({ data: { thread_id: threadId, message: content } });
      if ("persisted" in result && result.persisted === false) {
        qc.setQueryData(["coach-messages", threadId], (old: unknown) => {
          const list = Array.isArray(old) ? old : [];
          return [
            ...list,
            {
              id: `ephemeral-assistant-${Date.now()}`,
              thread_id: threadId,
              user_id: userId,
              role: "assistant",
              content: result.reply,
              created_at: new Date().toISOString(),
              model: result.model,
              tokens_in: null,
              tokens_out: null,
            },
          ];
        });
        toast.warning("Your coach reply is shown, but it could not be saved to this conversation.");
      } else {
        await qc.invalidateQueries({ queryKey: ["coach-messages", threadId] });
      }
      void track({ type: "coach_message" }, { silent: true });
      await qc.invalidateQueries({ queryKey: ["coach-threads", userId] });
    } catch (e) {
      toast.error(describeAiActionError(e, "Failed to send message."));
      // rollback optimistic
      await qc.invalidateQueries({ queryKey: ["coach-messages", threadId] });
    } finally {
      sendInFlightRef.current = false;
      setSending(false);
    }
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div
        ref={scrollRef}
        className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-3 py-4 sm:px-6"
      >
        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col">
          {isEmpty ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15">
                <Sparkles className="h-5 w-5 text-accent" />
              </div>
              <h3 className="mt-3 font-display text-xl">How can I help today?</h3>
              <p className="mt-1 text-sm text-muted-foreground">Try one of these to get started:</p>
              <div className="mt-4 grid w-full max-w-2xl min-w-0 gap-2 sm:grid-cols-2">
                {SUGGESTED.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleSend(s)}
                    disabled={sending}
                    className="min-w-0 rounded-2xl border border-border/60 bg-card px-4 py-3 text-left text-sm transition-organic hover:border-accent/40 hover:bg-secondary/50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((m) => (
                <MessageBubble key={m.id} messageId={m.id} role={m.role} content={m.content} />
              ))}
              {sending && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Coach is thinking…
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Dialog
        open={!!pendingReminderAction}
        onOpenChange={(o) => !o && setPendingReminderAction(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm reminder change</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>{pendingReminderAction?.confirmation}</p>
            {pendingReminderAction?.preview && (
              <p className="rounded-2xl bg-secondary p-3 text-foreground">
                {pendingReminderAction.preview}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setPendingReminderAction(null)}>
              Cancel
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setInput(pendingReminderAction?.preview ?? "");
                setPendingReminderAction(null);
              }}
            >
              Edit
            </Button>
            <Button
              onClick={async () => {
                if (!pendingReminderAction) return;
                try {
                  await applyReminder({ data: { action: pendingReminderAction.action } });
                  toast.success("Reminder updated");
                  setPendingReminderAction(null);
                  await qc.invalidateQueries({ queryKey: ["reminders", userId] });
                } catch (e) {
                  toast.error(describeAiActionError(e, "Could not apply reminder action."));
                }
              }}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <div className="shrink-0 border-t border-border/60 bg-background px-3 pb-3 pt-3 sm:px-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="mx-auto flex w-full min-w-0 max-w-3xl items-end gap-2"
        >
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your coach anything…"
            rows={1}
            className="max-h-40 min-h-[44px] min-w-0 resize-none rounded-2xl"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            disabled={sending}
            aria-label="Message"
          />
          <Button
            type="submit"
            size="icon"
            className="h-11 w-11 rounded-2xl"
            disabled={sending || !input.trim()}
            aria-label="Send message"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </form>
        <p className="mx-auto mt-2 max-w-3xl text-xs text-muted-foreground">
          AI can be inaccurate. Not medical advice.
        </p>
      </div>
    </div>
  );
}

function isReminderConfirmation(message: string): boolean {
  return /^(yes|yeah|yep|okay|ok|do it|set them up)$/i.test(message.trim());
}
function MessageFeedback({ messageId }: { messageId: string }) {
  const submitFeedback = useServerFn(submitAiFeedback);
  const [reportOpen, setReportOpen] = useState(false);
  const [category, setCategory] = useState("unsafe_advice");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(feedback: "helpful" | "not_helpful" | "report") {
    if (submitting) return;
    setSubmitting(true);
    try {
      await submitFeedback({
        data: {
          coachMessageId: messageId,
          feedback,
          ...(feedback === "report"
            ? {
                category: category as
                  | "unsafe_advice"
                  | "incorrect_information"
                  | "offensive_inappropriate"
                  | "medical_concern"
                  | "other",
                details,
              }
            : {}),
        },
      });
      toast.success(
        feedback === "report" ? "Report submitted. Thank you." : "Thanks for your feedback.",
      );
      setReportOpen(false);
      setDetails("");
    } catch (error) {
      toast.error(
        describeAiActionError(error, "We couldn't submit your feedback. Please try again."),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="mt-2 flex flex-wrap gap-1">
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs"
          disabled={submitting}
          onClick={() => submit("helpful")}
        >
          Helpful
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs"
          disabled={submitting}
          onClick={() => submit("not_helpful")}
        >
          Not helpful
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs text-muted-foreground"
          disabled={submitting}
          onClick={() => setReportOpen(true)}
        >
          Report
        </Button>
      </div>
      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report AI response</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <label className="block text-sm font-medium" htmlFor="ai-report-category">
              Reason
            </label>
            <select
              id="ai-report-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              disabled={submitting}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="unsafe_advice">Unsafe advice</option>
              <option value="incorrect_information">Incorrect information</option>
              <option value="offensive_inappropriate">Offensive or inappropriate</option>
              <option value="medical_concern">Medical concern</option>
              <option value="other">Other</option>
            </select>
            <label className="block text-sm font-medium" htmlFor="ai-report-details">
              Details (optional)
            </label>
            <Textarea
              id="ai-report-details"
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              maxLength={500}
              disabled={submitting}
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" disabled={submitting} onClick={() => setReportOpen(false)}>
              Cancel
            </Button>
            <Button disabled={submitting} onClick={() => submit("report")}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function MessageBubble({
  messageId,
  role,
  content,
}: {
  messageId: string;
  role: string;
  content: string;
}) {
  const isUser = role === "user";
  return (
    <div className={`flex min-w-0 ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`min-w-0 max-w-[85%]  overflow-hidden px-3 py-3 text-sm sm:px-4 ${
          isUser ? "bg-primary text-primary-foreground rounded-2xl" : "bg-secondary text-foreground"
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{content}</p>
        ) : (
          <>
            <div className="prose prose-sm max-w-none break-words prose-p:my-2 prose-pre:max-w-full prose-pre:overflow-x-auto prose-pre:whitespace-pre-wrap prose-code:break-words prose-ul:my-2 prose-headings:font-display [overflow-wrap:anywhere] dark:prose-invert">
              <ReactMarkdown>{content}</ReactMarkdown>
            </div>
            <MessageFeedback messageId={messageId} />
          </>
        )}
      </div>
    </div>
  );
}

/**
 * Layout only: sets --coach-vh to the height actually visible above the on-screen
 * keyboard so the full-height chat and its composer stay above it. Mobile browsers
 * shrink the visual viewport; the Android app (Capacitor Keyboard, resize "body")
 * reports the keyboard height through keyboardWillShow / keyboardWillHide instead.
 */
function useCoachViewportHeight() {
  useEffect(() => {
    const root = document.documentElement;
    const vv = window.visualViewport;
    let keyboardHeight = 0;
    const update = () => {
      const visible = Math.min(
        vv?.height ?? window.innerHeight,
        window.innerHeight - keyboardHeight,
      );
      root.style.setProperty("--coach-vh", `${Math.round(visible)}px`);
    };
    const onShow = (e: Event) => {
      keyboardHeight = Number((e as Event & { keyboardHeight?: number }).keyboardHeight) || 0;
      update();
    };
    const onHide = () => {
      keyboardHeight = 0;
      update();
    };
    update();
    vv?.addEventListener("resize", update);
    window.addEventListener("resize", update);
    window.addEventListener("keyboardWillShow", onShow);
    window.addEventListener("keyboardWillHide", onHide);
    return () => {
      vv?.removeEventListener("resize", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("keyboardWillShow", onShow);
      window.removeEventListener("keyboardWillHide", onHide);
      root.style.removeProperty("--coach-vh");
    };
  }, []);
}
