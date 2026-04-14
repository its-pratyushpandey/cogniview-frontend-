import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BrainCircuit,
  Building2,
  ClipboardCheck,
  Code2,
  GraduationCap,
  Sparkles,
  Target,
  Timer,
  TrendingDown,
} from "lucide-react";

import { getCurrentUser } from "@/lib/actions/auth.action";
import { buildRecommendedActions } from "@/features/intelligence/engine/recommendation-engine";
import { getIntelligenceSnapshot } from "@/features/intelligence/services/intelligence.server";
import type {
  IntelligenceRecommendationPriority,
  IntelligenceRecommendedAction,
  UserIntelligenceSnapshot,
} from "@/features/intelligence/types";
import { getTopWeakAreas } from "@/features/intelligence/utils/adaptive";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Practice Hub | Cogniview",
  description: "Unified quick practice hub for MCQ, coding, aptitude, and interview preparation",
};

type PracticeModule = {
  title: string;
  description: string;
  href: string;
  icon: typeof ClipboardCheck;
  accent: string;
};

const QUICK_MODULES: PracticeModule[] = [
  {
    title: "MCQ",
    description: "Timed topic-wise quizzes with adaptive difficulty",
    href: "/mcq?source=practice-hub",
    icon: ClipboardCheck,
    accent: "from-primary/20 via-primary/10 to-transparent",
  },
  {
    title: "Coding",
    description: "Solve and run coding problems with AI evaluation",
    href: "/code-playground",
    icon: Code2,
    accent: "from-emerald-500/22 via-emerald-500/10 to-transparent",
  },
  {
    title: "Aptitude",
    description: "Speed, accuracy, and logical reasoning drills",
    href: "/aptitude",
    icon: BrainCircuit,
    accent: "from-cyan-500/20 via-cyan-500/10 to-transparent",
  },
  {
    title: "Interview",
    description: "Full mock interview sessions with feedback",
    href: "/interview",
    icon: GraduationCap,
    accent: "from-amber-500/22 via-amber-500/10 to-transparent",
  },
];

const CODING_TOPIC_KEYWORDS = [
  "recursion",
  "dynamic programming",
  "dp",
  "graph",
  "tree",
  "array",
  "string",
  "linked list",
  "stack",
  "queue",
  "binary search",
  "sorting",
  "hash",
  "algorithm",
  "backtracking",
  "greedy",
  "sliding window",
  "two pointer",
  "coding",
  "dsa",
];

const CS_REVISION_KEYWORDS = [
  "dbms",
  "database",
  "sql",
  "normalization",
  "join",
  "joins",
  "operating system",
  "os",
  "oops",
  "object oriented",
  "computer networks",
  "network",
  "cn",
  "system design",
  "microservice",
  "api design",
];

const COMMUNICATION_KEYWORDS = [
  "communication",
  "confidence",
  "fluency",
  "conciseness",
  "answer structure",
  "storytelling",
  "behavioral",
  "presentation",
  "interview",
];

const APTITUDE_KEYWORDS = [
  "aptitude",
  "probability",
  "permutation",
  "combination",
  "ratio",
  "percentage",
  "puzzle",
  "logical reasoning",
  "quant",
  "time and work",
  "speed",
  "accuracy",
];

function containsAny(topic: string, keywords: string[]): boolean {
  const lower = topic.toLowerCase();
  return keywords.some((keyword) => lower.includes(keyword));
}

function routeForTopic(topic: string): string {
  if (containsAny(topic, CODING_TOPIC_KEYWORDS)) return "/code-playground";
  if (containsAny(topic, CS_REVISION_KEYWORDS)) return "/revision";
  if (containsAny(topic, COMMUNICATION_KEYWORDS)) return "/interview";
  if (containsAny(topic, APTITUDE_KEYWORDS)) return "/aptitude";
  return `/mcq?topic=${encodeURIComponent(topic)}&source=practice-hub&autostart=1`;
}

function labelForRoute(route: string): string {
  if (route.startsWith("/code-playground")) return "Coding";
  if (route.startsWith("/revision")) return "Revision";
  if (route.startsWith("/interview")) return "Interview";
  if (route.startsWith("/aptitude")) return "Aptitude";
  if (route.startsWith("/company-prep")) return "Company";
  if (route.startsWith("/company-mode")) return "Company Settings";
  return "MCQ";
}

function priorityClass(priority: IntelligenceRecommendationPriority): string {
  if (priority === "urgent") {
    return "border-destructive/30 bg-destructive/12 text-destructive";
  }

  if (priority === "medium") {
    return "border-amber-500/30 bg-amber-500/10 text-amber-500";
  }

  return "border-border/70 bg-muted/55 text-muted-foreground";
}

function scoreClass(score: number): string {
  if (score >= 75) return "text-emerald-500";
  if (score >= 55) return "text-amber-500";
  return "text-destructive";
}

function formatRelativeTime(input: string): string {
  const timestamp = Date.parse(input);
  if (!Number.isFinite(timestamp)) return "Recently";

  const diffMs = timestamp - Date.now();
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  if (Math.abs(diffMs) < hour) {
    return rtf.format(Math.round(diffMs / minute), "minute");
  }

  if (Math.abs(diffMs) < day) {
    return rtf.format(Math.round(diffMs / hour), "hour");
  }

  return rtf.format(Math.round(diffMs / day), "day");
}

function routeForHistoryModule(module: string): string {
  const normalized = module.toLowerCase();

  if (normalized.includes("code")) return "/code-playground";
  if (normalized.includes("aptitude")) return "/aptitude";
  if (normalized.includes("company")) return "/company-prep";
  if (normalized.includes("interview") || normalized.includes("viva")) return "/interview";
  if (normalized.includes("resume")) return "/resume-analysis";
  if (normalized.includes("revision")) return "/revision";
  if (normalized.includes("progress")) return "/progress";

  return "/mcq";
}

function moduleLabel(module: string): string {
  if (!module.trim()) return "Practice";

  return module
    .replace(/[-_]/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((chunk) => chunk.charAt(0).toUpperCase() + chunk.slice(1))
    .join(" ");
}

function fallbackSuggestions(snapshot: UserIntelligenceSnapshot | null): IntelligenceRecommendedAction[] {
  const targetCompany =
    snapshot?.context.companyId ?? snapshot?.context.targetCompanies[0] ?? snapshot?.context.companyType ?? "";

  return [
    {
      action: "Run a Mixed MCQ Sprint",
      reason: "Reinforce recall with a timed mixed set across core subjects.",
      priority: "medium",
      route: "/mcq?source=practice-hub&autostart=1",
    },
    {
      action: "Solve One Coding Challenge",
      reason: "Keep problem-solving momentum with one focused coding run.",
      priority: "optional",
      route: "/code-playground",
    },
    {
      action: targetCompany ? `Take ${targetCompany} Company Test` : "Take Company-wise Mock Test",
      reason: "Company-targeted practice improves role relevance and interview readiness.",
      priority: "optional",
      route: "/company-prep",
    },
  ];
}

export default async function PracticePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  let snapshot: UserIntelligenceSnapshot | null = null;

  try {
    snapshot = await getIntelligenceSnapshot(user.id);
  } catch (error) {
    console.error("[practice/page] intelligence snapshot failed", error);
  }

  const weakAreas = getTopWeakAreas(snapshot, 8);
  const recommendedActions = snapshot
    ? buildRecommendedActions(snapshot, 4)
    : fallbackSuggestions(null);
  const suggestions = recommendedActions.length > 0 ? recommendedActions : fallbackSuggestions(snapshot);

  const recentHistory = snapshot?.history.slice(0, 7) ?? [];
  const recentEvents = snapshot?.recentEvents.slice(0, 7) ?? [];
  const readinessScore = snapshot
    ? Math.round(
        snapshot.metrics.interviewReadiness * 0.35 +
          snapshot.metrics.technicalDepth * 0.25 +
          snapshot.metrics.problemSolving * 0.25 +
          snapshot.metrics.communication * 0.15
      )
    : 0;

  const companyTarget =
    snapshot?.context.companyId ?? snapshot?.context.targetCompanies[0] ?? snapshot?.context.companyType ?? "";

  return (
    <div className="flex flex-col gap-6">
      <section className="relative overflow-hidden rounded-3xl border border-border/80 bg-card/75 p-6 shadow-xl shadow-black/25">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.2),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(16,185,129,0.14),transparent_35%)]"
          aria-hidden="true"
        />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary/80">Practice Workspace</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Practice Hub</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Launch focused practice modules, prioritize weak areas, and follow intelligence-driven suggestions.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-border/75 bg-background/45 px-4 py-3">
              <p className="text-xs text-muted-foreground">Readiness</p>
              <p className={cn("text-2xl font-semibold tracking-tight", scoreClass(readinessScore))}>
                {readinessScore}%
              </p>
            </div>
            <div className="rounded-2xl border border-border/75 bg-background/45 px-4 py-3">
              <p className="text-xs text-muted-foreground">Weak Areas</p>
              <p className="text-2xl font-semibold tracking-tight">{weakAreas.length}</p>
            </div>
            <div className="rounded-2xl border border-border/75 bg-background/45 px-4 py-3">
              <p className="text-xs text-muted-foreground">Target</p>
              <p className="truncate text-sm font-semibold">{companyTarget || "General Prep"}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-border/80 bg-card/75 p-5 shadow-lg shadow-black/20 sm:p-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Quick Practice</h2>
            <p className="text-sm text-muted-foreground">Choose a module and continue where you can gain the most.</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {QUICK_MODULES.map((module) => {
            const Icon = module.icon;
            return (
              <Link
                key={module.title}
                href={module.href}
                prefetch
                className="group relative overflow-hidden rounded-2xl border border-border/75 bg-background/45 p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-lg hover:shadow-black/30"
              >
                <div className={cn("pointer-events-none absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity duration-300 group-hover:opacity-100", module.accent)} />
                <div className="relative">
                  <span className="grid h-11 w-11 place-items-center rounded-xl border border-border/70 bg-secondary/70 text-foreground/90">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold tracking-tight">{module.title}</h3>
                  <p className="mt-1 min-h-10 text-sm text-muted-foreground">{module.description}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary">
                    Open module
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-5 rounded-2xl border border-border/70 bg-background/40 p-4">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold">Personalized Suggestions</h3>
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {suggestions.map((suggestion) => (
              <Link
                key={`${suggestion.action}-${suggestion.route}`}
                href={suggestion.route}
                prefetch
                className="group rounded-xl border border-border/70 bg-card/60 p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium">{suggestion.action}</p>
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
                      priorityClass(suggestion.priority)
                    )}
                  >
                    {suggestion.priority}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{suggestion.reason}</p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                  Go to {labelForRoute(suggestion.route)}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-border/80 bg-card/75 p-5 shadow-lg shadow-black/20 sm:p-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Weak Area Practice</h2>
            <p className="text-sm text-muted-foreground">Target high-impact topics from your intelligence profile.</p>
          </div>
          <Link
            href="/intelligence"
            className="text-sm font-medium text-primary transition-colors hover:text-primary/80"
          >
            Open Intelligence Core
          </Link>
        </div>

        {weakAreas.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {weakAreas.map((topic) => {
              const href = routeForTopic(topic);
              return (
                <Link
                  key={topic}
                  href={href}
                  prefetch
                  className="group rounded-2xl border border-border/70 bg-background/45 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-destructive/35"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="truncate text-sm font-semibold">{topic}</span>
                    <TrendingDown className="h-4 w-4 shrink-0 text-destructive" />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">Recommended module: {labelForRoute(href)}</p>
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                    Practice now
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </p>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border/70 bg-background/40 p-5">
            <p className="text-sm text-muted-foreground">
              No weak areas detected yet. Start a quick module to generate adaptive insights.
            </p>
            <Link
              href="/mcq?source=practice-hub&autostart=1"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary"
            >
              Start quick MCQ
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-border/80 bg-card/75 p-5 shadow-lg shadow-black/20 sm:p-6">
        <div className="mb-4">
          <h2 className="text-xl font-semibold tracking-tight">Company Practice</h2>
          <p className="text-sm text-muted-foreground">Prepare with company-specific mocks and context-aware targets.</p>
        </div>

        <div className="grid gap-3 lg:grid-cols-3">
          <Link
            href="/company-prep"
            prefetch
            className="group rounded-2xl border border-border/70 bg-background/45 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/35 lg:col-span-2"
          >
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-border/70 bg-secondary/70 text-foreground/90">
                <Building2 className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-base font-semibold">Company-wise Prep Workspace</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Run targeted tests, role-focused question sets, and adaptive practice loops.
                </p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                  Open company prep
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </p>
              </div>
            </div>
          </Link>

          <Link
            href="/company-mode"
            prefetch
            className="group rounded-2xl border border-border/70 bg-background/45 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/35"
          >
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-border/70 bg-secondary/70 text-foreground/90">
                <Target className="h-5 w-5" />
              </span>
              <div>
                <p className="text-base font-semibold">Set Company Mode</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Configure target company type and preferences for sharper recommendations.
                </p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                  Update target
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </p>
              </div>
            </div>
          </Link>
        </div>

        {snapshot?.context.recommendedRoles.length ? (
          <div className="mt-4 rounded-2xl border border-border/70 bg-background/40 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Recommended Roles</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {snapshot.context.recommendedRoles.slice(0, 8).map((role) => (
                <span
                  key={role}
                  className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
                >
                  {role}
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <section className="rounded-3xl border border-border/80 bg-card/75 p-5 shadow-lg shadow-black/20 sm:p-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Recent Activity</h2>
            <p className="text-sm text-muted-foreground">Your latest attempts and intelligence events across modules.</p>
          </div>
          <Link
            href="/progress"
            className="text-sm font-medium text-primary transition-colors hover:text-primary/80"
          >
            Open Progress
          </Link>
        </div>

        {recentHistory.length > 0 ? (
          <div className="space-y-2.5">
            {recentHistory.map((entry) => {
              const route = routeForHistoryModule(entry.module);
              return (
                <Link
                  key={entry.id}
                  href={route}
                  prefetch
                  className="group flex flex-col gap-3 rounded-xl border border-border/70 bg-background/45 p-3 transition-all duration-300 hover:border-primary/30 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-border/70 bg-muted/50 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                        {moduleLabel(entry.module)}
                      </span>
                      {entry.topic ? <span className="truncate text-sm font-medium">{entry.topic}</span> : null}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{formatRelativeTime(entry.createdAt)}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/70 px-2.5 py-1 text-xs font-semibold">
                      <Timer className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className={scoreClass(entry.score)}>{Math.round(entry.score)}%</span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : recentEvents.length > 0 ? (
          <div className="space-y-2.5">
            {recentEvents.map((event) => (
              <div
                key={event.id}
                className="rounded-xl border border-border/70 bg-background/45 p-3"
              >
                <p className="text-sm font-medium">{event.summary}</p>
                <p className="mt-1 text-xs text-muted-foreground">{formatRelativeTime(event.createdAt)}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border/70 bg-background/40 p-5 text-sm text-muted-foreground">
            No activity yet. Start a quick module to build your practice timeline.
          </div>
        )}
      </section>
    </div>
  );
}