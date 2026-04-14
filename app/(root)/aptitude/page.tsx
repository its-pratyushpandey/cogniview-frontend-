import dynamic from "next/dynamic";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.action";

const AptitudeTrainer = dynamic(() => import("@/components/AptitudeTrainer"), {
  loading: () => (
    <div className="relative min-h-screen bg-background px-4 pb-12 pt-24">
      <div className="h-[calc(100vh-160px)] animate-pulse rounded-2xl border border-border/70 bg-card/70" />
    </div>
  ),
});

export const metadata = {
  title: "Aptitude Trainer | Cogniview",
  description: "Master reasoning and aptitude with AI-powered training",
};

export default async function AptitudePage() {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect("/sign-in");
  }

  return (
    <div className="relative min-h-screen bg-background px-4 pb-12 pt-24">
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.16),transparent_36%),radial-gradient(circle_at_bottom_right,rgba(34,197,94,0.1),transparent_30%)]"
        aria-hidden="true"
      />
      <AptitudeTrainer userId={user.id} userName={user.name || "Student"} />
    </div>
  );
}
