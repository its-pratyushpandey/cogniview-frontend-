import { Suspense } from "react";
import { Manrope, Space_Grotesk } from "next/font/google";
import { getCurrentUserId } from "@/lib/actions/auth.action";
import { redirect } from "next/navigation";
import { ResumePrepWorkspace } from "@/features/resume-prep/components/ResumePrepWorkspace";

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

interface ResumePrepPageProps {
  searchParams: Promise<{ tab?: string }>;
}

type ResumePrepTab = "analyzer" | "builder";

function ResumePrepFallback() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="rounded-3xl border bg-card/60 p-6 text-sm text-muted-foreground">
        Loading resume preparation workspace...
      </div>
    </div>
  );
}

export default async function ResumePrepPage({ searchParams }: ResumePrepPageProps) {
  const [userId, params] = await Promise.all([getCurrentUserId(), searchParams]);

  if (!userId) {
    redirect("/sign-in");
  }

  const initialTab: ResumePrepTab = params.tab?.toLowerCase() === "builder" ? "builder" : "analyzer";

  return (
    <div className={`${headingFont.variable} ${bodyFont.variable}`}>
      <Suspense fallback={<ResumePrepFallback />}>
        <ResumePrepWorkspace userId={userId} initialTab={initialTab} />
      </Suspense>
    </div>
  );
}
