"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import api from "@/src/lib/axios";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, ArrowLeft, CheckCircle2 } from "lucide-react";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const email = searchParams.get("email") ?? "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const mutation = useMutation({
    mutationFn: async () => {
      await api.post("/Auth/reset-password", { token, newPassword });
    },
    onSuccess: () => {
      setIsSuccess(true);
      toast.success("Рамз бо муваффақият иваз шуд!");
      setTimeout(() => {
        router.push(`/auth/login${email ? `?email=${encodeURIComponent(email)}` : ""}`);
      }, 2000);
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Хатогӣ ҳангоми иваз кардани рамз"
      );
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      toast.error("Токени нодуруст ё мӯҳлаташ гузаштааст");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Рамз бояд ҳадди ақал 6 аломат дошта бошад");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Рамзҳо мувофиқат намекунанд");
      return;
    }
    mutation.mutate();
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center p-6 bg-background overflow-hidden z-[60]">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] -mr-64 -mt-64" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[100px] -ml-64 -mb-64" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md relative"
      >
        <div className="flex flex-col items-center mb-10 text-center gap-4">
          <Link href="/" className="group">
            <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-xl shadow-primary/20 transition-transform group-hover:scale-105">
              <span className="text-primary-foreground font-black text-2xl">A</span>
            </div>
          </Link>
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold font-heading text-foreground">
              Иваз кардани рамз
            </h1>
            <p className="text-muted-foreground text-sm max-w-[280px]">
              {email ? (
                <>
                  Барои <strong>{email}</strong> рамзи навро ворид кунед
                </>
              ) : (
                "Рамзи навро ворид кунед"
              )}
            </p>
          </div>
        </div>

        <div className="aj-card p-8 shadow-2xl shadow-primary/10 border-border/80 relative overflow-hidden">
          {isSuccess ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center space-y-6"
            >
              <div className="w-20 h-20 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={40} />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold">Рамз иваз шуд!</h3>
                <p className="text-sm text-muted-foreground">
                  Шумо ба саҳифаи вуруд равон карда мешавед...
                </p>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="newPassword">Рамзи нав</Label>
                <div className="relative group">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input
                    id="newPassword"
                    type={showPassword ? "text" : "password"}
                    placeholder="Ҳадди ақал 6 аломат"
                    className="pl-10 pr-10 h-11 border-border/50 focus:border-primary transition-all rounded-xl"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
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

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Тасдиқи рамз</Label>
                <div className="relative group">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input
                    id="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    placeholder="Рамзро такрор кунед"
                    className="pl-10 pr-10 h-11 border-border/50 focus:border-primary transition-all rounded-xl"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-3 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {newPassword && confirmPassword && newPassword !== confirmPassword && (
                <p className="text-xs text-destructive">Рамзҳо мувофиқат намекунанд</p>
              )}

              <Button
                type="submit"
                className="w-full h-11 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                disabled={
                  mutation.isPending ||
                  !newPassword.trim() ||
                  !confirmPassword.trim()
                }
              >
                {mutation.isPending ? (
                  <div className="flex items-center gap-2">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full"
                    />
                    Дар ҳоли иваз кардан...
                  </div>
                ) : (
                  "Иваз кардани рамз"
                )}
              </Button>
            </form>
          )}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-primary transition-colors group"
          >
            <ArrowLeft
              size={16}
              className="transition-transform group-hover:-translate-x-1"
            />
            Баргашт ба саҳифаи вуруд
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}
