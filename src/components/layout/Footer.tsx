"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Mail, Users, MessageSquare } from "lucide-react";
import { useTranslations } from "next-intl";

export function Footer() {
  const pathname = usePathname();
  const currentYear = new Date().getFullYear();
  const t = useTranslations("Footer");
  const nt = useTranslations("Navbar");

  if (pathname.startsWith("/auth") || pathname.startsWith("/messages")) {
    return null;
  }

  const footerSections = [
    {
      title: t("platform"),
      links: [
        { label: nt("jobs"), href: "/jobs" },
        { label: nt("companies"), href: "/organization" },
        { label: nt("network"), href: "/network" },
        { label: nt("ai_assistant"), href: "/ai" },
      ],
    },
    {
      title: t("for_companies"),
      links: [
        { label: nt("register"), href: "/auth/register" },
        { label: nt("login"), href: "/auth/login" },
      ],
    },
    {
      title: t("support"),
      links: [
        { label: t("help_center"), href: "#" },
        { label: t("terms_of_use"), href: "#" },
        { label: t("privacy_policy"), href: "#" },
        { label: t("contact_us"), href: "#" },
      ],
    },
  ];

  return (
    <footer className="bg-white dark:bg-card border-t border-border mt-auto pb-[calc(1rem+env(safe-area-inset-bottom)+4rem)] md:pb-0">
      <div className="aj-page py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-6">
            <Link href="/" className="flex items-center gap-2 group">
              <span className="grid h-10 w-10 place-content-center rounded-xl bg-primary text-primary-foreground font-bold text-lg shadow-lg shadow-primary/20 transition-transform group-hover:scale-105">
                A
              </span>
              <span className="font-bold text-2xl text-foreground tracking-tight">
                AI-JOB
              </span>
            </Link>
            <p className="text-muted-foreground text-sm max-w-sm leading-relaxed">
              {t("about_description")}
            </p>
            <div className="flex items-center gap-4">
              <a
                href="#"
                title="LinkedIn"
                className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all duration-300"
              >
                <Users size={18} />
              </a>
              <a
                href="#"
                title="Twitter"
                className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all duration-300"
              >
                <MessageSquare size={18} />
              </a>
              <a
                href="#"
                title="Facebook"
                className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all duration-300"
              >
                <Globe size={18} />
              </a>
              <a
                href="#"
                title="Instagram"
                className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all duration-300"
              >
                <Mail size={18} />
              </a>
            </div>
          </div>

          {/* Links Sections */}
          {footerSections.map((section) => (
            <div key={section.title} className="space-y-6">
              <h4 className="font-bold text-sm uppercase tracking-wider text-foreground">
                {section.title}
              </h4>
              <ul className="space-y-4">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200 block"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="pt-12 mt-12 border-t border-border flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col md:flex-row items-center gap-6 text-xs text-muted-foreground font-medium">
            <span>© {currentYear} AI-JOB. {t("all_rights_reserved")}.</span>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 cursor-pointer hover:text-primary transition-colors">
                <Globe size={14} /> {nt("home") === "Home" ? "English" : "Тоҷикӣ"}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-8 text-xs text-muted-foreground font-medium">
            <Link href="#" className="hover:text-primary transition-colors">
              {t("guide")}
            </Link>
            <Link href="#" className="hover:text-primary transition-colors">
              {t("privacy")}
            </Link>
            <Link href="#" className="hover:text-primary transition-colors">
              {t("terms")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
