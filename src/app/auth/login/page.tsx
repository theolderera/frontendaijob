"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLoginMutation } from "@/src/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowRight,
  Sparkles,
  Users,
} from "lucide-react";

function LoginForm() {
  const searchParams = useSearchParams();
  const [formData, setFormData] = useState({
    email: searchParams.get("email") ?? "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const t = useTranslations("Auth");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const loginMutation = useLoginMutation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(formData, {
      onError: (error: any) => {
        const message =
          error?.response?.data?.message || t("login_error");
        toast.error(message);
      },
      onSuccess: () => {
        toast.success(t("welcome"));
      },
    });
  };

  return (
    <div className="fixed inset-0 flex bg-background overflow-hidden z-[60]">
      {/* Left Panel: Branding & Marketing - hidden on mobile */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-primary items-center justify-center p-12 overflow-hidden">
        {/* Animated Background Orbs */}
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-20 -left-20 w-96 h-96 bg-accent/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], rotate: [0, -90, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-20 -right-20 w-[30rem] h-[30rem] bg-emerald-400/20 rounded-full blur-3xl"
        />

        <div className="relative z-10 max-w-lg text-primary-foreground space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-2xl">
              <span className="text-primary font-black text-2xl">A</span>
            </div>
            <span className="text-3xl font-bold tracking-tight">AI-JOB</span>
          </motion.div>

          <div className="space-y-4">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl font-extrabold leading-[1.1] font-heading"
            >
              {t("build_future_with_us_1")} <br />
              <span className="text-accent underline decoration-accent/30 underline-offset-8">
                {t("build_future_with_us_2")}
              </span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg text-primary-foreground/80 leading-relaxed"
            >
              {t("join_network_desc")}
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="grid grid-cols-2 gap-4 pt-4"
          >
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl">
              <Sparkles className="text-accent mb-2" size={24} />
              <p className="font-bold text-sm">{t("ai_recommendations")}</p>
              <p className="text-xs text-white/60 mt-1">
                {t("suitable_jobs")}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl">
              <Users className="text-accent mb-2" size={24} />
              <p className="font-bold text-sm">{t("large_network")}</p>
              <p className="text-xs text-white/60 mt-1">{t("professional_collabs")}</p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Panel: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-background relative overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-sm space-y-8"
        >
          <div className="text-center lg:text-left space-y-2">
            <h2 className="text-3xl font-bold font-heading">{t("welcome")}</h2>
            <p className="text-muted-foreground text-sm">
              {t("login_to_continue")}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">{t("email")}</Label>
                <div className="relative group">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
                  <Input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder={t("email_placeholder")}
                    className="pl-10 h-11 border-border/50 focus:border-primary transition-all rounded-xl"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">{t("password")}</Label>
                  <Link
                    href="/auth/forgot-password"
                    title={t("forgot_password")}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    {t("forgot_password")}
                  </Link>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder={t("password_placeholder")}
                    className="pl-10 pr-10 h-11 border-border/50 focus:border-primary transition-all rounded-xl"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? (
                <div className="flex items-center gap-2">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full"
                  />
                  {t("logging_in")}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {t("login")} <ArrowRight size={18} />
                </div>
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground pt-4 border-t border-border/50">
            {t("no_account")}{" "}
            <Link
              href="/auth/register"
              className="text-primary font-bold hover:underline underline-offset-4"
            >
              {t("register")}
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
