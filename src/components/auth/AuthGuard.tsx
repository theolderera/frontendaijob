"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/src/store/useAuthStore";

const ORG_ONLY_ROUTES = ["/applications/received", "/organization/mine"];
const CANDIDATE_ONLY_ROUTES: string[] = [];

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { token, user } = useAuthStore((state) => state);
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const isAuthRoute = pathname.startsWith("/auth");
    const isPublicRoute = pathname.startsWith("/reset-password");

    if (!token && !isAuthRoute && !isPublicRoute) {
      router.replace("/auth/login");
      return;
    }

    if (token && user) {
      if (ORG_ONLY_ROUTES.some((r) => pathname.startsWith(r)) && user.role !== "Organization" && user.role !== "Admin") {
        router.replace("/");
        return;
      }
      if (CANDIDATE_ONLY_ROUTES.some((r) => pathname.startsWith(r)) && user.role !== "Candidate" && user.role !== "Admin") {
        router.replace("/");
        return;
      }
    }
  }, [token, user, pathname, router, mounted]);

  if (!mounted) {
    return null;
  }

  if (!token && !pathname.startsWith("/auth") && !pathname.startsWith("/reset-password")) {
    return null;
  }

  return <>{children}</>;
}
