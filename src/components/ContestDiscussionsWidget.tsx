"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  MessageSquare,
  MessageSquarePlus,
  ExternalLink,
  ArrowRight,
  RefreshCw,
  Tag,
  Clock,
  Pin,
} from "lucide-react";
import {
  DISCUSSIONS_API_URL,
  formatRelativeTime,
  getCategoryMeta,
  parseApiError,
  type CreateThreadPayload,
  type CreateThreadResponse,
  type DiscussionThread,
  type DiscussionsListResponse,
} from "@/lib/discussions";
import {
  AuthorIdentity,
  DiscussionAuthModal,
  ModerationHoldNotice,
  SolvedBadge,
  ToastNotification,
  useDiscussionsAuth,
  useToast,
} from "./DiscussionShared";
import { DiscussionComposerModal } from "./DiscussionComposerModal";

type FilterMode = "unibciheadset" | "hardware" | "help";

const FILTER_TABS: { id: FilterMode; label: string; href: string }[] = [
  {
    id: "unibciheadset",
    label: "#UniBCIHeadset",
    href: "/community/discussions?tag=unibciheadset",
  },
  {
    id: "hardware",
    label: "Hardware & CAD",
    href: "/community/discussions?category=hardware",
  },
  {
    id: "help",
    label: "Help & Q&A",
    href: "/community/discussions?category=help",
  },
];

export function ContestDiscussionsWidget() {
  const {
    token,
    userEmail,
    authPrompt,
    requestAuth,
    closeAuthPrompt,
    saveSession,
    fetchWithAuth,
  } = useDiscussionsAuth();
  const { toast, showToast, dismissToast } = useToast();

  const [filterMode, setFilterMode] = useState<FilterMode>("unibciheadset");
  const [threads, setThreads] = useState<DiscussionThread[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [composerOpen, setComposerOpen] = useState(false);
  const [composerSubmitting, setComposerSubmitting] = useState(false);
  const [composerError, setComposerError] = useState<string | null>(null);
  const [moderationNotice, setModerationNotice] = useState<string | null>(null);

  const loadThreads = useCallback(async (mode: FilterMode) => {
    setError(null);
    try {
      const qs = new URLSearchParams({
        sort: "active",
        limit: "5",
        page: "1",
      });
      if (mode === "unibciheadset") {
        qs.set("tag", "unibciheadset");
      } else {
        qs.set("category", mode);
      }
      const res = await fetch(`${DISCUSSIONS_API_URL}?${qs.toString()}`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as DiscussionsListResponse;
      setThreads(data.results || []);
      setTotal(data.total || 0);
    } catch {
      setError("Could not load live threads right now.");
      setThreads([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const qs = new URLSearchParams({
      sort: "active",
      limit: "5",
      page: "1",
    });
    if (filterMode === "unibciheadset") {
      qs.set("tag", "unibciheadset");
    } else {
      qs.set("category", filterMode);
    }
    fetch(`${DISCUSSIONS_API_URL}?${qs.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<DiscussionsListResponse>;
      })
      .then((data) => {
        if (cancelled) return;
        setError(null);
        setThreads(data.results || []);
        setTotal(data.total || 0);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Could not load live threads right now.");
        setThreads([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [filterMode]);

  const handleOpenComposer = () => {
    if (!token) {
      requestAuth("ask a contest question", () => {
        setComposerError(null);
        setComposerOpen(true);
      });
      return;
    }
    setComposerError(null);
    setComposerOpen(true);
  };

  const handleCreateThread = async (payload: CreateThreadPayload) => {
    setComposerSubmitting(true);
    setComposerError(null);
    try {
      const tagsWithContest = payload.tags.includes("unibciheadset")
        ? payload.tags
        : ["unibciheadset", ...payload.tags].slice(0, 5);

      const res = await fetchWithAuth(DISCUSSIONS_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          tags: tagsWithContest,
        }),
      });
      if (!res.ok) {
        const err = await parseApiError(res);
        setComposerError(err.message || "Failed to post question.");
        return;
      }
      const data = (await res.json()) as CreateThreadResponse;
      setComposerOpen(false);
      if (data.moderationHold) {
        setModerationNotice(
          data.message ||
            "Your question is queued for quick moderation review before appearing publicly."
        );
      } else {
        showToast("Contest question posted to PiEEG Discussions!", "success");
        setFilterMode("unibciheadset");
        loadThreads("unibciheadset");
      }
    } catch {
      setComposerError("Network error while posting. Please try again.");
    } finally {
      setComposerSubmitting(false);
    }
  };

  const activeTab =
    FILTER_TABS.find((t) => t.id === filterMode) ?? FILTER_TABS[0];

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 shadow-sm overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/90 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-1">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>PiEEG Community Discussions (Filtered)</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100">
            Contest Q&amp;A &amp; Engineering Support
          </h3>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-0.5">
            Ask about board dimensions, 10-20 electrode spacing, or dry-contact
            holders. Questions asked here are auto-tagged{" "}
            <code className="px-1.5 py-0.5 rounded bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 font-mono text-[11px]">
              #unibciheadset
            </code>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleOpenComposer}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>Ask a Contest Question</span>
          </button>
          <Link
            href={activeTab.href}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-200 hover:border-cyan-400 dark:hover:border-cyan-500 text-xs sm:text-sm font-semibold transition-colors"
          >
            <span>Open Forum</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Filter pills */}
      <div className="px-5 sm:px-6 py-3 border-b border-zinc-200/80 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-zinc-950/40">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_TABS.map((tab) => {
            const active = tab.id === filterMode;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setLoading(true);
                  setFilterMode(tab.id);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-cyan-600 text-white border-cyan-600 dark:bg-cyan-500 dark:text-zinc-950 dark:border-cyan-400"
                    : "bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:border-cyan-400/60"
                }`}
              >
                <Tag className="w-3 h-3" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            setLoading(true);
            loadThreads(filterMode);
          }}
          aria-label="Refresh threads"
          className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>{total} threads</span>
        </button>
      </div>

      {moderationNotice && (
        <div className="p-4">
          <ModerationHoldNotice
            message={moderationNotice}
            onDismiss={() => setModerationNotice(null)}
          />
        </div>
      )}

      {/* Thread list */}
      <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
        {loading ? (
          <div className="p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
            Loading contest discussions...
          </div>
        ) : error ? (
          <div className="p-6 text-center">
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
              {error}
            </p>
            <Link
              href={activeTab.href}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline"
            >
              <span>View directly in Community Discussions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : threads.length === 0 ? (
          <div className="p-7 text-center">
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 mb-1">
              No threads with{" "}
              <span className="font-mono text-cyan-600 dark:text-cyan-400">
                {activeTab.label}
              </span>{" "}
              yet.
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4">
              Be the first maker to ask a question about headset measurements,
              enclosures, or 10-20 electrode holders, or browse{" "}
              <button
                type="button"
                onClick={() => setFilterMode("hardware")}
                className="text-cyan-600 dark:text-cyan-400 underline cursor-pointer"
              >
                Hardware &amp; CAD
              </button>{" "}
              threads.
            </p>
            <button
              type="button"
              onClick={handleOpenComposer}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              <span>Start the first #UniBCIHeadset thread</span>
            </button>
          </div>
        ) : (
          threads.map((thread) => {
            const cat = getCategoryMeta(thread.category);
            return (
              <Link
                key={thread.id}
                href={`/community/discussions/${thread.id}`}
                className="block p-4 sm:px-6 hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      {thread.isPinned && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                          <Pin className="w-2.5 h-2.5" />
                          Pinned
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${cat.pillClass}`}
                      >
                        {cat.label}
                      </span>
                      {thread.acceptedReplyId && <SolvedBadge />}
                    </div>

                    <h4 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 line-clamp-1">
                      {thread.title}
                    </h4>

                    {thread.bodyPreview && (
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-1 mt-0.5">
                        {thread.bodyPreview}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                      <AuthorIdentity author={thread.author} />
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatRelativeTime(thread.lastActivityAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 text-xs font-semibold text-zinc-600 dark:text-zinc-400 pt-1">
                    <span className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800">
                      ▲ {thread.score}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800">
                      <MessageSquare className="w-3.5 h-3.5" />
                      {thread.replyCount}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>

      <div className="px-5 sm:px-6 py-3 bg-zinc-50/70 dark:bg-zinc-900/60 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
        <span className="text-zinc-500 dark:text-zinc-400">
          Need real-time chat?{" "}
          <a
            href="https://discord.gg/neJ45FR6Sv"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Jump into Discord
          </a>
        </span>
        <Link
          href={activeTab.href}
          className="inline-flex items-center gap-1 font-semibold text-cyan-600 dark:text-cyan-400 hover:underline"
        >
          <span>See all {activeTab.label} threads</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <DiscussionAuthModal
        prompt={authPrompt}
        initialEmail={userEmail}
        onClose={closeAuthPrompt}
        onSuccess={(accessToken, refreshToken, email, user) => {
          saveSession(accessToken, refreshToken, email, user);
          showToast("Email verified!", "success");
        }}
      />

      <DiscussionComposerModal
        open={composerOpen}
        mode="create"
        defaultCategory="hardware"
        submitting={composerSubmitting}
        error={composerError}
        onClose={() => setComposerOpen(false)}
        onSubmit={handleCreateThread}
      />

      <ToastNotification toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
