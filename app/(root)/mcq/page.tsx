import dynamic from "next/dynamic";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.action";

const MCQPractice = dynamic(() => import("@/components/MCQPractice"), {
  loading: () => (
    <div className="relative min-h-screen bg-background px-4 pb-12 pt-24">
      <div className="h-[calc(100vh-160px)] animate-pulse rounded-2xl border border-border/70 bg-card/70" />
    </div>
  ),
});

interface MCQPageProps {
  searchParams: Promise<{
    source?: string;
    role?: string;
    subject?: string;
    topic?: string;
    difficulty?: string;
    companyType?: string;
    focus?: string;
    count?: string;
    autostart?: string;
  }>;
}

export const metadata = {
  title: "MCQ Practice | Cogniview",
  description: "Practice placement-level MCQs with AI-powered generation",
};

export default async function MCQPage({ searchParams }: MCQPageProps) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  
  if (!user) {
    redirect("/sign-in");
  }

  const parsedCount = Number(params.count);
  const initialConfig = {
    source: params.source,
    roleLabel: params.role,
    subject: params.subject,
    topic: params.topic,
    difficulty: params.difficulty,
    companyType: params.companyType,
    focus: params.focus,
    count: Number.isFinite(parsedCount) ? parsedCount : undefined,
    autostart: params.autostart === "1" || params.autostart === "true",
  };

  return (
    <div className="relative min-h-screen bg-background px-4 pb-12 pt-24">
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(34,197,94,0.12),transparent_32%)]"
        aria-hidden="true"
      />
      <MCQPractice userId={user.id} userName={user.name || "Student"} initialConfig={initialConfig} />
    </div>
  );
}
