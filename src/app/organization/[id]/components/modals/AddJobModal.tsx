"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useOrganizationUIStore } from "@/src/store/useOrganizationUIStore";
import { useAddJobMutation, useOrganizationQuery } from "@/src/hooks/useOrganizationQueries";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, 
  Briefcase, 
  DollarSign, 
  MapPin, 
  Clock, 
  FileText, 
  Plus, 
  RefreshCcw
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  title: z.string().min(2, "Сарлавҳа ҳатмӣ аст"),
  description: z.string().optional(),
  salaryMin: z.number().min(0).optional(),
  salaryMax: z.number().min(0).optional(),
  location: z.string().optional(),
  jobType: z.enum(["FullTime", "PartTime", "Contract", "Freelance", "Remote"]).optional(),
  experienceLevel: z.string().optional(),
  experienceRequired: z.number().min(0).optional(),
});

type FormValues = z.infer<typeof schema>;

export function AddJobModal({ orgId }: { orgId: string }) {
  const { isAddJobOpen, setAddJobOpen } = useOrganizationUIStore((s) => s);
  const { data: org } = useOrganizationQuery(orgId);
  const addMutation = useAddJobMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      jobType: "FullTime",
    }
  });

  if (!isAddJobOpen || !org?.id) return null;

  const onSubmit = (data: FormValues) => {
    addMutation.mutate(
      { ...data, organizationId: org.id },
      { 
        onSuccess: () => {
          setAddJobOpen(false);
          reset();
        } 
      }
    );
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-100 flex items-center justify-center p-4 overflow-y-auto custom-scrollbar">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setAddJobOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white dark:bg-zinc-950 rounded-[2.5rem] shadow-2xl w-full max-w-2xl relative z-10 overflow-hidden border border-border/50 my-8"
        >
          {/* Header */}
          <div className="p-8 pb-4 flex items-center justify-between border-b border-border/40">
            <div className="flex items-center gap-4">
               <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 shadow-inner">
                  <Briefcase size={28} />
               </div>
               <div>
                  <h2 className="text-2xl font-black text-foreground tracking-tight">Эълони Корӣ</h2>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Иловаи вакансияи нав</p>
               </div>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setAddJobOpen(false)}
              className="rounded-xl hover:bg-secondary transition-all"
            >
              <X size={20} />
            </Button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-8">
            <div className="space-y-6">
              {/* Title Section */}
              <div className="space-y-3">
                <label className="text-xs font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2 pl-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Сарлавҳаи вазифа
                </label>
                <div className="relative">
                  <Input
                    {...register("title")}
                    placeholder="Масалан: Senior UI/UX Designer"
                    className="h-14 rounded-2xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all pl-5 text-sm font-bold"
                  />
                  {errors.title && (
                    <p className="text-rose-500 text-[10px] font-black uppercase mt-2 pl-2">
                       {errors.title.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Salary Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2 pl-1">
                    <DollarSign size={14} className="text-emerald-500" /> Маош (Min)
                  </label>
                  <Input
                    type="number"
                    {...register("salaryMin", { valueAsNumber: true })}
                    placeholder="0"
                    className="h-14 rounded-2xl bg-secondary/30 border-border/50 pl-5 text-sm font-bold"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2 pl-1">
                    <DollarSign size={14} className="text-emerald-500" /> Маош (Max)
                  </label>
                  <Input
                    type="number"
                    {...register("salaryMax", { valueAsNumber: true })}
                    placeholder="10000"
                    className="h-14 rounded-2xl bg-secondary/30 border-border/50 pl-5 text-sm font-bold"
                  />
                </div>
              </div>

              {/* Type & Location Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2 pl-1">
                    <Clock size={14} className="text-emerald-500" /> Навъи кор
                  </label>
                  <select 
                    {...register("jobType")} 
                    className="w-full h-14 rounded-2xl bg-secondary/30 border-border/50 border px-5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 appearance-none bg-no-repeat bg-[right_1.25rem_center] bg-[length:1em_1em] dark:bg-zinc-900/50"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='C19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")` }}
                  >
                    <option value="FullTime">Full Time</option>
                    <option value="PartTime">Part Time</option>
                    <option value="Contract">Contract</option>
                    <option value="Freelance">Freelance</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2 pl-1">
                    <MapPin size={14} className="text-emerald-500" /> Макон
                  </label>
                  <Input
                    {...register("location")}
                    placeholder="Душанбе ё Remote"
                    className="h-14 rounded-2xl bg-secondary/30 border-border/50 pl-5 text-sm font-bold"
                  />
                </div>
              </div>

              {/* Description Section */}
              <div className="space-y-3">
                <label className="text-xs font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2 pl-1">
                  <FileText size={14} className="text-emerald-500" /> Тавсифи вазифа
                </label>
                <Textarea
                  {...register("description")}
                  rows={6}
                  placeholder="Талабот ва шартҳои корро инҷо нависед..."
                  className="rounded-[2rem] bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all p-6 text-sm font-medium leading-relaxed min-h-[160px]"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-4 pt-4 border-t border-border/40">
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => setAddJobOpen(false)}
                className="h-14 rounded-2xl px-10 font-black text-xs uppercase tracking-widest hover:bg-secondary"
              >
                Бекор кардан
              </Button>
              <Button
                type="submit"
                disabled={addMutation.isPending}
                className="h-14 rounded-2xl px-10 bg-emerald-500 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-500/20 hover:scale-[1.02] transition-all"
              >
                {addMutation.isPending ? (
                   <RefreshCcw size={20} className="animate-spin" />
                ) : (
                   <span className="flex items-center gap-2">
                      <Plus size={20} /> Илова кардан
                   </span>
                )}
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
