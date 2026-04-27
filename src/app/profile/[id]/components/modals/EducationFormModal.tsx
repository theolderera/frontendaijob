"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useProfileUIStore } from "@/src/store/useProfileUIStore";
import { useAddEducationMutation, useUpdateEducationMutation, useEducationQuery } from "@/src/hooks/useProfileQueries";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { GraduationCap, Calendar, BookOpen, Sparkles, X, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const schema = z.object({
  institution: z.string().min(2, "Номи донишгоҳ ҳатмӣ аст"),
  degree: z.string().min(2, "Дараҷа ҳатмӣ аст"),
  field: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function EducationFormModal({ userId }: { userId: number }) {
  const { isEditEducationOpen, editingEducationId, setEditEducationOpen } = useProfileUIStore((s) => s);

  const addMutation = useAddEducationMutation();
  const updateMutation = useUpdateEducationMutation();
  const { data: educationList } = useEducationQuery(userId);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (isEditEducationOpen) {
      if (editingEducationId && educationList) {
        const edu = educationList.find((e) => e.id === editingEducationId);
        if (edu) {
          reset({
            institution: edu.institution || "",
            degree: edu.degree || "",
            field: edu.field || "",
            startDate: edu.startDate ? edu.startDate.slice(0, 7) : "",
            endDate: edu.endDate ? edu.endDate.slice(0, 7) : "",
            description: edu.description || "",
          });
        }
      } else {
        reset({ institution: "", degree: "", field: "", startDate: "", endDate: "" });
      }
    }
  }, [isEditEducationOpen, editingEducationId, educationList, reset]);

  if (!isEditEducationOpen) return null;

  const onSubmit = (data: FormValues) => {
    const payload = {
      userId,
      institution: data.institution,
      degree: data.degree,
      field: data.field,
      startDate: data.startDate || undefined,
      endDate: data.endDate || undefined,
      description: data.description,
    };

    if (editingEducationId) {
      updateMutation.mutate({ id: editingEducationId, payload }, {
        onSuccess: () => setEditEducationOpen(false),
      });
    } else {
      addMutation.mutate(payload as Parameters<typeof addMutation.mutate>[0], {
        onSuccess: () => setEditEducationOpen(false),
      });
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white dark:bg-zinc-950 rounded-[2.5rem] shadow-2xl w-full max-w-lg relative z-10 overflow-hidden border border-border/50"
        >
          <div className="p-8 pb-4 flex items-center justify-between border-b border-border/40">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                <GraduationCap size={28} />
              </div>
              <div>
                <h2 className="text-2xl font-black text-foreground tracking-tight">
                  {editingEducationId ? "Таҳрири таҳсилот" : "Иловаи таҳсилот"}
                </h2>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Маълумоти илмӣ</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setEditEducationOpen(false)} className="rounded-xl">
              <X size={20} />
            </Button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 pl-1 flex items-center gap-2">
                  <Sparkles size={12} className="text-primary" /> Донишгоҳ / Муассиса
                </label>
                <input {...register("institution")} className="w-full h-12 px-5 rounded-xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="Масалан: Донишгоҳи Миллӣ" />
                {errors.institution && <p className="text-rose-500 text-[10px] font-black uppercase mt-1 pl-1">{errors.institution.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 pl-1 flex items-center gap-2">
                  <BookOpen size={12} className="text-primary" /> Дараҷа (Ихтисос)
                </label>
                <input {...register("degree")} className="w-full h-12 px-5 rounded-xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="Масалан: Бакалавр, Технология" />
                {errors.degree && <p className="text-rose-500 text-[10px] font-black uppercase mt-1 pl-1">{errors.degree.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 pl-1 flex items-center gap-2">
                  <BookOpen size={12} className="text-primary" /> Риштаи таҳсил
                </label>
                <input {...register("field")} className="w-full h-12 px-5 rounded-xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="Масалан: Информатика" />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 pl-1 flex items-center gap-2">
                    <Calendar size={12} className="text-primary" /> Соли оғоз
                  </label>
                  <input type="text" placeholder="СССС-ММ" {...register("startDate")} className="w-full h-12 px-5 rounded-xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm font-bold" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 pl-1 flex items-center gap-2">
                    <Calendar size={12} className="text-primary" /> Соли анҷом
                  </label>
                  <input type="text" placeholder="СССС-ММ" {...register("endDate")} className="w-full h-12 px-5 rounded-xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm font-bold" />
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tight mt-1 pl-1">Холӣ монед, агар ҳоло ҳам хонед.</p>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-border/40">
              <Button type="button" variant="ghost" onClick={() => setEditEducationOpen(false)} className="h-14 rounded-2xl px-8 font-black text-xs uppercase tracking-widest hover:bg-secondary transition-all">
                Бекор кардан
              </Button>
              <Button type="submit" disabled={addMutation.isPending || updateMutation.isPending} className="h-14 rounded-2xl px-10 bg-primary text-primary-foreground font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all">
                {addMutation.isPending || updateMutation.isPending ? <Loader2 className="animate-spin" /> : "Сабт кардан"}
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
