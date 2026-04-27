"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useProfileUIStore } from "@/src/store/useProfileUIStore";
import {
  useUpdateProfileMutation,
  useAddProfileMutation,
  useProfileQuery,
} from "@/src/hooks/useProfileQueries";
import api from "@/src/lib/axios";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

const schema = z.object({
  fullName: z.string().min(2, "Ном ҳатмӣ аст"),
  headline: z.string().optional(),
  location: z.string().optional(),
  bio: z.string().optional(),
  avatarUrl: z.string().optional(),
  bannerUrl: z.string().optional(),
  website: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function EditBasicProfileModal({
  userId,
  profileId,
}: {
  userId: number;
  profileId?: number;
}) {
  const { isEditBasicOpen, setEditBasicOpen } = useProfileUIStore((s) => s);
  const authUser = useAuthStore((s) => s.user);

  const addMutation = useAddProfileMutation();
  const updateMutation = useUpdateProfileMutation();
  const { data: profile } = useProfileQuery(userId);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (isEditBasicOpen && profile) {
      reset({
        fullName: profile.user?.fullName || authUser?.fullName || "",
        headline: profile.headline || "",
        location: profile.location || "",
        bio: profile.bio || "",
        avatarUrl: profile.avatarUrl || "",
        bannerUrl: profile.bannerUrl || "",
        website: profile.website || "",
      });
    }
  }, [isEditBasicOpen, profile, reset, authUser]);

  if (!isEditBasicOpen) return null;

  const onSubmit = async (data: FormValues) => {
    const { fullName, ...profileFields } = data;

    // Update user name if changed
    if (fullName && fullName !== profile?.user?.fullName) {
      await api.patch(`/User/${userId}`, { fullName });
    }

    // Update or create profile
    if (profileId) {
      updateMutation.mutate(
        { id: profileId, payload: profileFields },
        { onSuccess: () => setEditBasicOpen(false) },
      );
    } else {
      addMutation.mutate(
        { ...profileFields, userId },
        { onSuccess: () => setEditBasicOpen(false) },
      );
    }
  };

  const isPending = updateMutation.isPending || addMutation.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4">
      <div className="bg-white dark:bg-zinc-950 rounded-4xl shadow-2xl w-full max-w-md p-8 border border-border/50 relative overflow-hidden">
        <h2 className="text-2xl font-black text-foreground tracking-tight mb-6 flex items-center gap-3">
           <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Sparkles size={20} />
           </div>
           Таҳрири маълумоти асосӣ
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 block">Номи пурра</label>
            <input
              {...register("fullName")}
              className="w-full h-11 px-4 rounded-xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {errors.fullName && (
              <p className="text-rose-500 text-[10px] font-black uppercase mt-1">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 block">Сарлавҳа (Headline)</label>
            <input {...register("headline")} className="w-full h-11 px-4 rounded-xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="Масалан: Backend Developer" />
          </div>

          <div>
            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 block">Макони зист (Location)</label>
            <input {...register("location")} className="w-full h-11 px-4 rounded-xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="Душанбе, Тоҷикистон" />
          </div>

          <div>
            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 block">Дар бораи ман</label>
            <textarea
              {...register("bio")}
              rows={4}
              className="w-full p-4 rounded-xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 min-h-[100px]"
              placeholder="Ман барномасозам..."
            />
          </div>

          <div>
            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 block">Вебсайт</label>
            <input {...register("website")} className="w-full h-11 px-4 rounded-xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="https://yoursite.com" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 block">URL-и Аватар</label>
              <input {...register("avatarUrl")} className="w-full h-11 px-4 rounded-xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="Тасвири профил" />
            </div>
            <div>
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 block">URL-и Пасманзар</label>
              <input {...register("bannerUrl")} className="w-full h-11 px-4 rounded-xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="Тасвири пушти профил" />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-border/50">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setEditBasicOpen(false)}
              className="h-12 rounded-xl px-6 font-black text-xs uppercase tracking-widest hover:bg-secondary"
            >
              Бекор кардан
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="h-12 rounded-xl px-8 bg-primary text-primary-foreground font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all"
            >
              Сабт кардан
            </Button>
          </div>
        </form>
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl pointer-events-none" />
      </div>
    </div>
  );
}
