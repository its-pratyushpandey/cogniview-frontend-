import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.action";
import AppShell from "@/components/shell/AppShell";
import { IntelligenceProvider } from "@/features/intelligence/context/IntelligenceProvider";

const Layout = async ({ children }: { children: ReactNode }) => {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  return (
    <IntelligenceProvider userId={user.id}>
      <AppShell user={user}>{children}</AppShell>
    </IntelligenceProvider>
  );
};

export default Layout;
