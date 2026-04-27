"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Building2,
  Home,
  MessageSquare,
  Sparkles,
  Users,
  Bell,
  UserCircle,
  LogOut,
  ChevronDown,
  Globe,
} from "lucide-react";
import { useNotificationsQuery } from "@/src/hooks/useNotification";
import { useTranslations } from "next-intl";
import { ThemeToggle } from "@/src/components/ui/ThemeToggle";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("Navbar");

  const [mounted, setMounted] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const { user, logout } = useAuthStore((state) => state);

  useEffect(() => {
    // eslint-disable-next-line react-compiler/react-compiler
    setMounted(true);
  }, []);

  // Close dropdowns on route change
  useEffect(() => {
    // eslint-disable-next-line react-compiler/react-compiler
    setUserDropdownOpen(false);
    setLangDropdownOpen(false);
  }, [pathname]);

  const { data: notifications } = useNotificationsQuery(user?.id, !!user);

  if (pathname.startsWith("/auth")) {
    return null;
  }

  const unreadCount = notifications?.filter((n) => !n.isRead).length || 0;

  let links = [
    { href: "/", label: t("home"), icon: Home },
    { href: "/messages", label: t("messages"), icon: MessageSquare, badge: 0 },
    {
      href: "/notifications",
      label: t("notifications"),
      icon: Bell,
      badge: unreadCount,
    },
  ];

  if (user?.role === "Organization") {
    links = [
      ...links,
      { href: "/organization/mine", label: t("my_company"), icon: Building2 },
      {
        href: "/applications/received",
        label: t("applications"),
        icon: BriefcaseBusiness,
      },
    ];
  } else {
    links = [
      ...links,
      { href: "/network", label: t("network"), icon: Users },
      { href: "/jobs", label: t("jobs"), icon: BriefcaseBusiness },
      { href: "/organization", label: t("companies"), icon: Building2 },
      { href: "/ai", label: t("ai_assistant"), icon: Sparkles },
    ];
  }

  const getInitials = (name: string) => {
    return (
      name
        ?.split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2) || "U"
    );
  };

  const changeLanguage = (lang: string) => {
    document.cookie = `NEXT_LOCALE=${lang}; path=/; max-age=31536000`;
    router.refresh();
    setLangDropdownOpen(false);
  };

  if (!mounted)
    return <div className="h-16 border-b border-border bg-background" />;

  return (
    <nav className="sticky top-0 z-50 border-b border-border/60 bg-white/80 dark:bg-black/80 backdrop-blur-[20px] shadow-sm transition-all duration-300">
      <div className="aj-page py-0 h-16 flex items-center justify-between">
        {/* Left: Brand Logo & Desktop Nav */}
        <div className="flex items-center gap-8 h-full">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <span className="grid h-9 w-9 place-content-center rounded-xl bg-primary text-primary-foreground font-bold text-base shadow-lg shadow-primary/20 transition-transform group-hover:scale-105">
              A
            </span>
            <span className="font-bold text-xl text-foreground tracking-tight hidden sm:block">
              AI-JOB
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-1 h-full">
            {links.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`aj-nav-link flex flex-col items-center justify-center px-4 h-full gap-1 transition-all ${
                    isActive ? "text-primary font-bold after:w-full" : ""
                  }`}
                >
                  <div className="relative">
                    <link.icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                    {link.badge !== undefined && link.badge > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[8px] font-black text-white ring-2 ring-background animate-in zoom-in">
                        {link.badge > 9 ? "9+" : link.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] md:text-[11px] font-semibold invisible md:visible">
                    {link.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right: Auth & User Profile */}
        <div className="flex items-center gap-3">
          <ThemeToggle />

          {/* Language Switcher */}
          <div className="relative">
            <button
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-muted transition-colors border border-transparent hover:border-border text-muted-foreground hover:text-foreground"
            >
              <Globe size={20} />
            </button>
            {langDropdownOpen && (
              <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-card border border-border shadow-2xl rounded-2xl p-2 animate-in fade-in slide-in-from-top-2 duration-200">
                <button
                  onClick={() => changeLanguage("tj")}
                  className="w-full flex items-center px-3 py-2.5 rounded-xl text-sm hover:bg-muted transition-colors font-medium"
                >
                  Тоҷикӣ
                </button>
                <button
                  onClick={() => changeLanguage("en")}
                  className="w-full flex items-center px-3 py-2.5 rounded-xl text-sm hover:bg-muted transition-colors font-medium mt-1"
                >
                  English
                </button>
              </div>
            )}
          </div>

          {user ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-full hover:bg-muted transition-all duration-200 border border-transparent hover:border-border"
              >
                <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs ring-2 ring-background">
                  {getInitials(user.fullName)}
                </div>
                <div className="hidden sm:flex flex-col items-start leading-tight">
                  <span className="text-sm font-semibold text-foreground max-w-[120px] truncate">
                    {user.fullName}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {user.role === "Organization"
                      ? t("organization_role")
                      : t("candidate_role")}
                  </span>
                </div>
                <ChevronDown
                  size={14}
                  className={`text-muted-foreground transition-transform duration-300 ${userDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>

              {/* User Dropdown */}
              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-card border border-border shadow-2xl rounded-2xl p-2 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-3 py-2 border-b border-border/50 mb-1">
                    <p className="text-xs font-semibold text-muted-foreground">
                      {t("my_account")}
                    </p>
                  </div>
                  <Link
                    href="/profile/me"
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm hover:bg-muted transition-colors font-medium"
                  >
                    <UserCircle size={18} className="text-primary" />
                    {t("profile")}
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      router.push("/auth/login");
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-destructive hover:bg-destructive/10 transition-colors font-medium mt-1"
                  >
                    <LogOut size={18} />
                    {t("logout")}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/auth/login">
                <button className="px-5 py-2 text-sm font-semibold rounded-full hover:bg-muted transition-colors">
                  {t("login")}
                </button>
              </Link>
              <Link href="/auth/register">
                <button className="px-5 py-2 text-sm font-semibold rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:scale-105 transition-all">
                  {t("register")}
                </button>
              </Link>
            </div>
          )}

        </div>
      </div>
    </nav>
  );
}
