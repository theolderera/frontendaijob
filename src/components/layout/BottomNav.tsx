"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/src/store/useAuthStore";
import {
  Home,
  MessageSquare,
  Bell,
  BriefcaseBusiness,
  Users,
  Building2,
} from "lucide-react";
import { useNotificationsQuery } from "@/src/hooks/useNotification";
import { useTranslations } from "next-intl";

export function BottomNav() {
  const pathname = usePathname();
  const t = useTranslations("Navbar");
  const { user } = useAuthStore((state) => state);
  const { data: notifications } = useNotificationsQuery(user?.id, !!user);

  if (pathname.startsWith("/auth") || !user) {
    return null;
  }

  const unreadCount = notifications?.filter((n) => !n.isRead).length || 0;

  let links = [
    { href: "/", label: t("home"), icon: Home },
    { href: "/network", label: t("network"), icon: Users },
    { href: "/jobs", label: t("jobs"), icon: BriefcaseBusiness },
    { href: "/messages", label: t("messages"), icon: MessageSquare, badge: 0 },
    { href: "/notifications", label: t("notifications"), icon: Bell, badge: unreadCount },
  ];

  if (user?.role === "Organization") {
    links = [
      { href: "/", label: t("home"), icon: Home },
      { href: "/organization/mine", label: t("my_company"), icon: Building2 },
      { href: "/applications/received", label: t("applications"), icon: BriefcaseBusiness },
      { href: "/messages", label: t("messages"), icon: MessageSquare, badge: 0 },
      { href: "/notifications", label: t("notifications"), icon: Bell, badge: unreadCount },
    ];
  }

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-card/95 backdrop-blur-xl border-t border-border/60 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_24px_rgba(0,0,0,0.06)]">
      <div className="flex items-center justify-around h-16 px-2">
        {links.map((link) => {
          const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <div className="relative flex items-center justify-center w-12 h-8 rounded-full transition-all">
                {isActive && (
                  <div className="absolute inset-0 bg-primary/10 rounded-full scale-110" />
                )}
                <link.icon size={22} strokeWidth={isActive ? 2.5 : 2} className="relative z-10" />
                {link.badge !== undefined && link.badge > 0 && (
                  <span className="absolute -top-1 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-black text-white ring-2 ring-background animate-in zoom-in z-20">
                    {link.badge > 9 ? "9+" : link.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] font-medium tracking-wide ${isActive ? "font-bold text-primary" : ""}`}>
                {link.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
