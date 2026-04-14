import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getCurrentUserId } from "@/lib/actions/auth.action";
import { CompanyPrepShell } from "@/features/company-prep/components/CompanyPrepShell";

interface CompanyPrepPageProps {
  searchParams: Promise<{
    companyId?: string;
    roleId?: string;
  }>;
}

function normalizeQueryValue(value: string | undefined): string | null {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function PageFallback() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="rounded-2xl border bg-card/50 p-6 text-sm text-muted-foreground">
        Loading company preparation workspace...
      </div>
    </div>
  );
}

export default async function CompanyPrepPage({ searchParams }: CompanyPrepPageProps) {
  const [userId, params] = await Promise.all([getCurrentUserId(), searchParams]);

  if (!userId) {
    redirect("/sign-in");
  }

  const initialCompanyId = normalizeQueryValue(params.companyId);
  const initialRoleId = normalizeQueryValue(params.roleId);

  return (
    <div className="relative min-h-screen bg-background">
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_12%_8%,rgba(99,102,241,0.14),transparent_34%),radial-gradient(circle_at_84%_92%,rgba(34,197,94,0.1),transparent_30%)]"
        aria-hidden="true"
      />
      <Suspense fallback={<PageFallback />}>
        <CompanyPrepShell
          userId={userId}
          initialCompanyId={initialCompanyId}
          initialRoleId={initialRoleId}
        />
      </Suspense>
    </div>
  );
}
