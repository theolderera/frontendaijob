"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useProfileUIStore } from "@/src/store/useProfileUIStore";
import { useAddExperienceMutation, useUpdateExperienceMutation, useExperienceQuery } from "@/src/hooks/useProfileQueries";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Briefcase, Calendar, Building2, Sparkles, X, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const schema = z.object({
  company: z.string().min(2, "Номи ширкат ҳатмӣ аст"),
  title: z.string().min(2, "Вазифа ҳатмӣ аст"),
  startDate: z.string().refine((val) => !isNaN(Date.parse(val)), "Санаи оғоз нодуруст аст"),
  endDate: z.string().optional(),
  location: z.string().optional(),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function ExperienceFormModal({ userId }: { userId: number }) {
  const { isEditExperienceOpen, editingExperienceId, setEditExperienceOpen } = useProfileUIStore((s) => s);

  const addMutation = useAddExperienceMutation();
  const updateMutation = useUpdateExperienceMutation();
  const { data: experiences } = useExperienceQuery(userId);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (isEditExperienceOpen) {
      if (editingExperienceId && experiences) {
        const exp = experiences.find((e) => e.id === editingExperienceId);
        if (exp) {
          reset({
            company: exp.company || "",
            title: exp.title || "",
            startDate: exp.startDate ? exp.startDate.slice(0, 10) : "",
            endDate: exp.endDate ? exp.endDate.slice(0, 10) : "",
            location: exp.location || "",
            description: exp.description || "",
          });
        }
      } else {
        reset({ company: "", title: "", startDate: "", endDate: "" });
      }
    }
  }, [isEditExperienceOpen, editingExperienceId, experiences, reset]);

  if (!isEditExperienceOpen) return null;

  const onSubmit = (data: FormValues) => {
    const payload = {
      userId,
      company: data.company,
      title: data.title,
      startDate: data.startDate,
      endDate: data.endDate || undefined,
      location: data.location,
      description: data.description,
    };

    if (editingExperienceId) {
      updateMutation.mutate({ id: editingExperienceId, payload }, {
        onSuccess: () => setEditExperienceOpen(false),
      });
    } else {
      addMutation.mutate(payload as Parameters<typeof addMutation.mutate>[0], {
        onSuccess: () => setEditExperienceOpen(false),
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
                <Briefcase size={28} />
              </div>
              <div>
                <h2 className="text-2xl font-black text-foreground tracking-tight">
                  {editingExperienceId ? "Таҳрири таҷриба" : "Иловаи таҷриба"}
                </h2>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Таҷрибаи касбӣ</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setEditExperienceOpen(false)} className="rounded-xl">
              <X size={20} />
            </Button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 pl-1 flex items-center gap-2">
                  <Sparkles size={12} className="text-primary" /> Вазифа
                </label>
                <input {...register("title")} className="w-full h-12 px-5 rounded-xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="Масалан: Backend Developer" />
                {errors.title && <p className="text-rose-500 text-[10px] font-black uppercase mt-1 pl-1">{errors.title.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 pl-1 flex items-center gap-2">
                  <Building2 size={12} className="text-primary" /> Номи ширкат
                </label>
                <input {...register("company")} className="w-full h-12 px-5 rounded-xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="Масалан: TechSomon" />
                {errors.company && <p className="text-rose-500 text-[10px] font-black uppercase mt-1 pl-1">{errors.company.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 pl-1 flex items-center gap-2">
                    <Calendar size={12} className="text-primary" /> Санаи оғоз
                  </label>
                  <input type="date" {...register("startDate")} className="w-full h-12 px-5 rounded-xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm font-bold" />
                  {errors.startDate && <p className="text-rose-500 text-[10px] font-black uppercase mt-1 pl-1">{errors.startDate.message}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 pl-1 flex items-center gap-2">
                    <Calendar size={12} className="text-primary" /> Санаи анҷом
                  </label>
                  <input type="date" {...register("endDate")} className="w-full h-12 px-5 rounded-xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm font-bold" />
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tight mt-1 pl-1">Холӣ монед, агар то ҳол кор кунед.</p>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-border/40">
              <Button type="button" variant="ghost" onClick={() => setEditExperienceOpen(false)} className="h-14 rounded-2xl px-8 font-black text-xs uppercase tracking-widest hover:bg-secondary transition-all">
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
