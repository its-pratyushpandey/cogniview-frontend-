"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

import { isFullScreenRoute } from "@/components/shell/nav";

const FloatingChatButton = dynamic(() => import("@/components/FloatingChatButton"), {
  ssr: false,
  loading: () => null,
});

export default function GlobalOverlays() {
  const pathname = usePathname();
  const fullScreen = isFullScreenRoute(pathname);

  if (fullScreen) return null;

  return <FloatingChatButton />;
}
