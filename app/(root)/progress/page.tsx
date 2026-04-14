import dynamic from "next/dynamic";
import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/lib/actions/auth.action";

const SubjectProgressHeatmap = dynamic(() => import("@/components/SubjectProgressHeatmap"), {
  loading: () => (
    <div className="space-y-6">
      <div className="h-8 w-60 animate-pulse rounded-xl bg-muted/60" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-32 animate-pulse rounded-2xl border border-border/70 bg-card/60" />
        ))}
      </div>
    </div>
  ),
});

const ProgressPage = async () => {
  const userId = await getCurrentUserId();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="page-container">
      <SubjectProgressHeatmap userId={userId} />
    </div>
  );
};

export default ProgressPage;
