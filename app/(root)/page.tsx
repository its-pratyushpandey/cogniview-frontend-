import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Building2, Mic, ClipboardCheck, FileSearch, Code2, BarChart3 } from "lucide-react";

import { getCurrentUser } from "@/lib/actions/auth.action";
import { getInterviewsByUserId } from "@/lib/actions/general.action";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import HomeWeaknessInsights from "@/features/intelligence/components/HomeWeaknessInsights";
import RecommendedActionsPanel from "@/features/intelligence/components/RecommendedActionsPanel";
import SubjectProgressHeatmap from "@/components/SubjectProgressHeatmap";

function StatCard({
  title,
  value,
  helper,
  valueClassName,
}: {
  title: string;
  value: ReactNode;
  helper?: string;
  valueClassName?: string;
}) {
  return (
    <Card className="h-full border-border/80 bg-card/75 shadow-lg shadow-black/20 transition-transform duration-200 hover:-translate-y-1">
      <CardHeader className="pb-4">
        <CardDescription>{title}</CardDescription>
        <CardTitle
          className={cn("text-4xl font-semibold tracking-tight tabular-nums", valueClassName)}
        >
          {value}
        </CardTitle>
      </CardHeader>
      {helper ? (
        <CardContent className="pt-0 text-sm text-muted-foreground">{helper}</CardContent>
      ) : null}
    </Card>
  );
}

function ActionTile({
  href,
  title,
  description,
  icon: Icon,
  emphasis,
}: {
  href: string;
  title: string;
  description: string;
  icon: typeof Mic;
  emphasis?: boolean;
}) {
  return (
    <Link
      href={href}
      prefetch
      className={cn(
        "group flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-md shadow-black/20 transition-all duration-200 hover:-translate-y-1",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        emphasis
          ? "border-primary/35 bg-gradient-to-r from-primary/18 to-accent/12 hover:from-primary/24 hover:to-accent/18"
          : "border-border/80 bg-card/70 hover:border-primary/35 hover:bg-card/90"
      )}
    >
      <span
        className={cn(
          "grid h-10 w-10 shrink-0 place-items-center rounded-xl border",
          "bg-secondary/65 text-foreground/90",
          emphasis ? "border-primary/35" : "border-border/70"
        )}
        aria-hidden="true"
      >
        <Icon className="h-4 w-4" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold leading-none">{title}</span>
        <span className="mt-1 block truncate text-xs text-muted-foreground">{description}</span>
      </span>

      <ArrowRight
        className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const interviews = (await getInterviewsByUserId(user.id)) ?? [];

  const completed = interviews.filter((i) => i.finalized).length;
  const lastInterview = interviews[0];
  const uniqueRoles = new Set(interviews.map((i) => i.role).filter(Boolean)).size;
  const lastRole = lastInterview?.role?.trim();
  const lastType = lastInterview?.type?.trim();
  const lastLevel = lastInterview?.level?.trim();

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <section className="relative overflow-hidden rounded-3xl border border-border/80 bg-card/75 p-6 shadow-xl shadow-black/20">
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-accent/10"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Welcome back, {user.name}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Your placement prep dashboard—interviews, practice, and progress in one place.
            </p>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 lg:gap-3 xl:grid-cols-6">
            <ActionTile
              href="/interview"
              title="Start interview"
              description="Mock + AI feedback"
              icon={Mic}
              emphasis
            />
            <ActionTile
              href="/mcq"
              title="Practice MCQs"
              description="Timed quizzes"
              icon={ClipboardCheck}
            />
            <ActionTile
              href="/resume-analysis"
              title="Analyze resume"
              description="ATS + suggestions"
              icon={FileSearch}
            />
            <ActionTile
              href="/code-playground"
              title="Playground"
              description="Run + evaluate"
              icon={Code2}
            />
            <ActionTile
              href="/answer-scoring"
              title="Analyze My Answers"
              description="AI score + feedback"
              icon={BarChart3}
            />
            <ActionTile
              href="/company-prep"
              title="Company prep"
              description="Role-wise targeted prep"
              icon={Building2}
            />
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Completed Interviews" value={String(completed)} helper="Finalized mock interviews" />
        <StatCard title="Roles Practiced" value={String(uniqueRoles)} helper="Unique role profiles attempted" />
        <StatCard
          title="Last Session"
          value={lastRole || "—"}
          valueClassName="truncate text-2xl sm:text-3xl"
          helper={
            lastInterview
              ? [lastType, lastLevel].filter(Boolean).join(" • ") || "—"
              : "Start an interview to build your history"
          }
        />
      </div>

      {/* Recommended Actions */}
      <RecommendedActionsPanel />

      {/* Insights + Progress */}
      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="border-border/80 bg-card/75 shadow-lg shadow-black/20 lg:col-span-2">
          <CardHeader>
            <CardTitle>Weakness Insights</CardTitle>
            <CardDescription>Fast signals you can act on today</CardDescription>
          </CardHeader>
          <CardContent>
            <HomeWeaknessInsights />
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card/75 shadow-lg shadow-black/20 lg:col-span-3">
          <CardHeader>
            <CardTitle>Progress Heatmap</CardTitle>
            <CardDescription>Subject mastery across topics</CardDescription>
          </CardHeader>
          <CardContent>
            <SubjectProgressHeatmap userId={user.id} embedded />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
