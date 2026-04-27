"use client";

import { useState } from "react";
import Link from "next/link";
import { useRegisterMutation } from "@/src/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  User,
  Building2,
  Mail,
  Lock,
  Phone,
  UserCircle,
  ArrowRight,
  ShieldCheck,
  Briefcase,
  Eye,
  EyeOff,
  CheckCircle2
} from "lucide-react";
import { useTranslations } from "next-intl";

export default function RegisterPage() {
  const [role, setRole] = useState<"Candidate" | "Organization">("Candidate");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const registerMutation = useRegisterMutation();
  const t = useTranslations("Auth");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate(
      {
        ...formData,
        role: role,
      },
      {
        onError: (error: any) => {
          const message =
            error?.response?.data?.message || t("register_error");
          toast.error(message);
        },
        onSuccess: () => {
          toast.success(t("account_created"));
        },
      },
    );
  };

  return (
    <div className="fixed inset-0 flex bg-background overflow-hidden z-[60]">
      {/* Left Panel: Branding & Trust */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-primary items-center justify-center p-12 overflow-hidden">
        {/* Background Patterns */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_2px_2px,white_1px,transparent_0)] bg-[size:32px_32px]" />

        <div className="relative z-10 max-w-lg text-primary-foreground space-y-10">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-primary font-black text-xl">A</span>
            </div>
            <span className="text-2xl font-bold tracking-tight">AI-JOB</span>
          </Link>

          <div className="space-y-6">
            <motion.h1
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-5xl font-extrabold leading-tight font-heading"
            >
              {t("join_and_grow_1")} <br />
              <span className="text-accent underline decoration-accent/30 underline-offset-4">
                {t("join_and_grow_2")}
              </span>
            </motion.h1>

            <ul className="space-y-5">
              {[
                { icon: ShieldCheck, text: t("data_safety") },
                { icon: Briefcase, text: t("thousands_new_vacancies") },
                { icon: CheckCircle2, text: t("personal_ai_recommendations") },
              ].map((item, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="flex items-center gap-4 text-lg font-medium text-primary-foreground/90"
                >
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                    <item.icon size={18} className="text-accent" />
                  </div>
                  {item.text}
                </motion.li>
              ))}
            </ul>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="p-6 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10"
          >
            <p className="italic text-primary-foreground/70 text-sm">
              {t("testimonial_text")}
            </p>
            <div className="mt-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-accent/20" />
              <div>
                <p className="font-bold text-sm">Саида Баҳромова</p>
                <p className="text-xs text-white/50">Full-stack Developer</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Panel: Registration Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-background relative overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md space-y-8 py-12"
        >
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-extrabold font-heading">
              {t("create_account")}
            </h2>
            <p className="text-muted-foreground text-sm">
              {t("enter_info_to_start")}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Role Selection */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { id: "Candidate", label: t("candidate"), icon: User },
                { id: "Organization", label: t("organization"), icon: Building2 },
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id as "Candidate" | "Organization")}
                  className={`relative flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-300 ${
                    role === r.id
                      ? "border-primary bg-primary/5 text-primary shadow-inner"
                      : "border-border hover:border-border-hover bg-card text-muted-foreground"
                  }`}
                >
                  <div
                    className={`p-2 rounded-xl ${role === r.id ? "bg-primary text-primary-foreground" : "bg-muted"}`}
                  >
                    <r.icon size={20} />
                  </div>
                  <span className="text-sm font-bold">{r.label}</span>
                  {role === r.id && (
                    <motion.div
                      layoutId="role-check"
                      className="absolute -top-2 -right-2 bg-primary text-white rounded-full p-0.5"
                    >
                      <CheckCircle2 size={14} />
                    </motion.div>
                  )}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {/* Full Name */}
              <div className="space-y-2">
                <Label htmlFor="fullName">{t("full_name")}</Label>
                <div className="relative group">
                  <UserCircle className="absolute left-3 top-3 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder={t("full_name_placeholder")}
                    className="pl-10 h-11 rounded-xl"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">{t("email")}</Label>
                <div className="relative group">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder={t("email_placeholder")}
                    className="pl-10 h-11 rounded-xl"
                    required
                  />
                </div>
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label htmlFor="phoneNumber">{t("phone")}</Label>
                <div className="relative group">
                  <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input
                    id="phoneNumber"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    placeholder={t("phone_placeholder")}
                    className="pl-10 h-11 rounded-xl"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password">{t("password")}</Label>
                <div className="relative group">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder={t("password_placeholder")}
                    className="pl-10 h-11 rounded-xl"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-12 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? (
                t("registering")
              ) : (
                <div className="flex items-center gap-2">
                  {t("register")} <ArrowRight size={18} />
                </div>
              )}
            </Button>

            <p className="text-center text-sm text-muted-foreground pt-4">
              {t("already_have_account")}{" "}
              <Link
                href="/auth/login"
                className="text-primary font-bold hover:underline underline-offset-4"
              >
                {t("login")}
              </Link>
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
