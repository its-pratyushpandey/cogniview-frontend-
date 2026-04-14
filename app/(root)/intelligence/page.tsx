import dynamic from "next/dynamic";
import { redirect } from "next/navigation";

import { getCurrentUserId } from "@/lib/actions/auth.action";

const IntelligenceDashboard = dynamic(
  () =>
    import("@/features/intelligence/components/IntelligenceDashboard").then(
      (module) => module.IntelligenceDashboard
    ),
  {
    loading: () => (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-32 animate-pulse rounded-2xl border border-border/70 bg-card/60" />
        ))}
      </div>
    ),
  }
);

export const metadata = {
  title: "Intelligence Core | Cogniview",
  description: "Unified adaptive intelligence dashboard for interview preparation",
};

export default async function IntelligencePage() {
  const userId = await getCurrentUserId();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <IntelligenceDashboard userId={userId} />
    </div>
  );
}
