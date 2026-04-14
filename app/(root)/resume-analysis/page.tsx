import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Manrope, Space_Grotesk } from "next/font/google";

import { getCurrentUserId } from "@/lib/actions/auth.action";
import { ResumeAnalysisShell } from "@/features/resume-analysis/components/ResumeAnalysisShell";

const headingFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--resume-font",
  weight: ["500", "700"],
});

const bodyFont = Manrope({
  subsets: ["latin"],
  variable: "--resume-body-font",
  weight: ["400", "500", "600"],
});

function ResumeAnalysisFallback() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="rounded-3xl border bg-card/60 p-6 text-sm text-muted-foreground">
        Loading resume intelligence workspace...
      </div>
    </div>
  );
}

export default async function ResumeAnalysisPage() {
  const userId = await getCurrentUserId();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className={`${headingFont.variable} ${bodyFont.variable}`}>
      <Suspense fallback={<ResumeAnalysisFallback />}>
        <ResumeAnalysisShell userId={userId} />
      </Suspense>
    </div>
  );
}
