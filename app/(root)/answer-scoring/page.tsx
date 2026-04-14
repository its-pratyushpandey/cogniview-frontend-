import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/lib/actions/auth.action";
import { getFeedbackByInterviewId } from "@/lib/actions/general.action";
import AnswerQualityScoring from "@/components/AnswerQualityScoring";

export const metadata = {
  title: "Answer Quality Scoring | Cogniview",
  description: "Detailed analysis of your interview answers",
};

interface PageProps {
  searchParams: Promise<{ transcript?: string; interviewId?: string }>;
}

type TranscriptMessage = { role: string; content: string };

function normalizeTranscript(entries: TranscriptMessage[]): TranscriptMessage[] {
  return entries
    .filter((entry) => typeof entry.content === "string" && entry.content.trim().length > 0)
    .map((entry) => ({ role: entry.role, content: entry.content.trim() }));
}

function buildTranscriptFromFeedback(feedback: Feedback | null): TranscriptMessage[] {
  if (!feedback) {
    return [];
  }

  const withTranscript = feedback as Feedback & { transcript?: TranscriptMessage[] };
  if (Array.isArray(withTranscript.transcript) && withTranscript.transcript.length > 0) {
    return normalizeTranscript(withTranscript.transcript);
  }

  if (Array.isArray(feedback.perQuestionSummary) && feedback.perQuestionSummary.length > 0) {
    const merged = feedback.perQuestionSummary.flatMap((summary) => [
      { role: "assistant", content: summary.question },
      { role: "user", content: summary.userAnswer || "No answer captured." },
    ]);
    return normalizeTranscript(merged);
  }

  return [];
}

export default async function AnswerScoringPage({ searchParams }: PageProps) {
  const [userId, params] = await Promise.all([getCurrentUserId(), searchParams]);

  if (!userId) {
    redirect("/sign-in");
  }

  const transcriptData = params.transcript;
  const interviewId = params.interviewId || "";

  // Parse transcript from query parameter
  let transcript: TranscriptMessage[] = [];
  if (transcriptData) {
    try {
      const parsed = JSON.parse(decodeURIComponent(transcriptData)) as TranscriptMessage[];
      transcript = normalizeTranscript(parsed);
    } catch (error) {
      console.error("Error parsing transcript:", error);
    }
  }

  if (!transcript.length && interviewId) {
    const feedback = await getFeedbackByInterviewId({ interviewId, userId });
    transcript = buildTranscriptFromFeedback(feedback);
  }

  return (
    <div className="relative min-h-screen bg-background px-4 pb-12 pt-24">
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(34,197,94,0.12),transparent_32%)]"
        aria-hidden="true"
      />
      <AnswerQualityScoring transcript={transcript} interviewId={interviewId} userId={userId} />
    </div>
  );
}
