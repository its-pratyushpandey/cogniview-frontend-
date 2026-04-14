"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";

export default function LayoutWrapper({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  
  // Full-screen routes that should have no margin/padding
  const fullScreenRoutes = ['/code-playground', '/interview', '/viva'];
  const isFullScreenRoute = fullScreenRoutes.some(route => pathname.startsWith(route));
  
  return (
    <main className={`root-layout ${isFullScreenRoute ? 'full-screen' : ''}`}>
      {children}
    </main>
  );
}
