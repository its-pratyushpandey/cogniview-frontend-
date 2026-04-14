import Link from "next/link";
import { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { redirect } from "next/navigation";

import InterviewSuggestions from "@/components/InterviewSuggestions";
import { getCurrentUserId } from "@/lib/actions/auth.action";
import {
  getFeedbackByInterviewId,
  getInterviewsByUserId,
} from "@/lib/actions/general.action";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Interview Insights | Cogniview",
  description:
    "Data-driven interview suggestions based on your real interview sessions",
};

interface PageProps {
  searchParams: Promise<{ interviewId?: string }>;
}

type TranscriptMessage = { role: string; content: string };
type FeedbackWithTranscript = Feedback & { transcript?: TranscriptMessage[] };

async function getCachedInterviews(userId: string): Promise<Interview[]> {
  const loadInterviews = unstable_cache(
    async () => {
      const interviews = await getInterviewsByUserId(userId);
      return interviews ?? [];
    },
    ["interview-suggestions-interviews", userId],
    { revalidate: 120 }
  );

  return loadInterviews();
}

async function getCachedFeedback(
  interviewId: string,
  userId: string
): Promise<Feedback | null> {
  const loadFeedback = unstable_cache(
    async () => getFeedbackByInterviewId({ interviewId, userId }),
    ["interview-suggestions-feedback", userId, interviewId],
    { revalidate: 120 }
  );

  return loadFeedback();
}

function uniqueStrings(values: string[]): string[] {
  const seen = new Set<string>();
  const output: string[] = [];

  for (const value of values) {
    const normalized = value.trim();
    if (!normalized) continue;

    const key = normalized.toLowerCase();
    if (seen.has(key)) continue;

    seen.add(key);
    output.push(normalized);
  }

  return output;
}

function buildTranscript(feedback: Feedback | null): TranscriptMessage[] {
  const withTranscript = feedback as FeedbackWithTranscript | null;

  if (withTranscript?.transcript && withTranscript.transcript.length > 0) {
    return withTranscript.transcript
      .filter(
        (entry) =>
          typeof entry.content === "string" && entry.content.trim().length > 0
      )
      .map((entry) => ({
        role: entry.role,
        content: entry.content.trim(),
      }));
  }

  if (
    Array.isArray(feedback?.perQuestionSummary) &&
    feedback.perQuestionSummary.length > 0
  ) {
    return feedback.perQuestionSummary.flatMap((summary) => [
      { role: "assistant", content: summary.question },
      { role: "user", content: summary.userAnswer || "No answer captured." },
    ]);
  }

  return [];
}

function buildWeakAreas(feedback: Feedback | null): string[] {
  if (!feedback) return [];

  if (feedback.sessionSummary?.focusAreas?.length) {
    return uniqueStrings(feedback.sessionSummary.focusAreas);
  }

  if (feedback.areasForImprovement?.length) {
    return uniqueStrings(feedback.areasForImprovement);
  }

  return [];
}

function deriveSuggestedTopics(weakAreas: string[]): string[] {
  if (weakAreas.length === 0) return [];

  return weakAreas.slice(0, 6).map((area) => `Master ${area}`);
}

function formatInterviewLabel(interview: Interview): string {
  const createdAt = new Date(interview.createdAt);
  const dateLabel = Number.isNaN(createdAt.getTime())
    ? "Unknown date"
    : createdAt.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

  const role = interview.role?.trim() || "General Role";
  const type = interview.type?.trim() || "Mixed";

  return `${role} • ${type} • ${dateLabel}`;
}

export default async function InterviewSuggestionsPage({ searchParams }: PageProps) {
  const userId = await getCurrentUserId();
  if (!userId) {
    redirect("/sign-in");
  }

  const params = await searchParams;
  const interviews = await getCachedInterviews(userId);

  if (interviews.length === 0) {
    return (
      <Card className="rounded-3xl border-border/80 bg-card/75 shadow-lg shadow-black/20">
        <CardHeader>
          <CardTitle>Interview Insights</CardTitle>
          <CardDescription>
            Complete an interview to get suggestions.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/interview">Start Interview</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Back to Dashboard</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const selectedInterview =
    interviews.find((interview) => interview.id === params.interviewId) ??
    interviews[0];

  const feedback = await getCachedFeedback(selectedInterview.id, userId);
  const transcript = buildTranscript(feedback);
  const weakAreas = buildWeakAreas(feedback);
  const suggestedTopics = deriveSuggestedTopics(weakAreas);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-border/80 bg-card/75 p-6 shadow-lg shadow-black/20">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Interview Insights
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          AI-generated suggestions based on your real interview session data.
        </p>
      </section>

      {interviews.length > 1 ? (
        <Card className="rounded-2xl border-border/80 bg-card/75 shadow-lg shadow-black/20">
          <CardHeader>
            <CardTitle className="text-base">Select Session</CardTitle>
            <CardDescription>
              Choose which interview session to analyze.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              method="GET"
              className="flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <select
                name="interviewId"
                defaultValue={selectedInterview.id}
                className="h-10 flex-1 rounded-xl border border-border/80 bg-secondary/60 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                {interviews.map((interview) => (
                  <option key={interview.id} value={interview.id}>
                    {formatInterviewLabel(interview)}
                  </option>
                ))}
              </select>

              <Button type="submit" variant="outline" className="rounded-xl">
                Load Session
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <InterviewSuggestions
        interviewId={selectedInterview.id}
        transcript={transcript}
        feedback={feedback}
        weakAreas={weakAreas}
        suggestedTopics={suggestedTopics}
      />
    </div>
  );
}
