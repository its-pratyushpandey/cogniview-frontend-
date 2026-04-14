"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import AppSidebar from "@/components/shell/AppSidebar";
import AppTopbar from "@/components/shell/AppTopbar";
import PageTransition from "@/components/shell/PageTransition";
import PerformanceProfiler from "@/components/shell/PerformanceProfiler";
import { isFullScreenRoute } from "@/components/shell/nav";

const STORAGE_KEY = "cogniview.sidebar.collapsed";

export default function AppShell({
  user,
  children,
}: {
  user: User;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const fullScreen = isFullScreenRoute(pathname);

  const [collapsed, setCollapsed] = React.useState(false);
  const toggleCollapsed = React.useCallback(() => setCollapsed((value) => !value), []);

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === "1") setCollapsed(true);
    } catch {
      // ignore
    }
  }, []);

  React.useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, collapsed ? "1" : "0");
    } catch {
      // ignore
    }
  }, [collapsed]);

  if (fullScreen) {
    return <div className="min-h-dvh bg-background text-foreground">{children}</div>;
  }

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <div className="flex min-h-dvh">
        <AppSidebar
          user={user}
          collapsed={collapsed}
          onToggleCollapsed={toggleCollapsed}
        />

        <div className={cn("flex min-w-0 flex-1 flex-col")}> 
          <AppTopbar user={user} />

          <main className="flex-1">
            <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
              <PerformanceProfiler id="app-route-content" thresholdMs={24}>
                <PageTransition>{children}</PageTransition>
              </PerformanceProfiler>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
