"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useOrganizationUIStore } from "@/src/store/useOrganizationUIStore";
import {
  useUpdateOrganizationMutation,
  useAddOrganizationMutation,
  useOrganizationQuery,
} from "@/src/hooks/useOrganizationQueries";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { X, Building2, MapPin, Image as ImageIcon, CheckCircle2, RefreshCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  name: z.string().min(2, "Ном ҳатмӣ аст"),
  description: z.string().optional(),
  type: z.enum(["Startup", "Company", "Agency"]).optional(),
  location: z.string().optional(),
  logoUrl: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function EditOrgModal({ orgId }: { orgId: string }) {
  const { isEditOrgOpen, setEditOrgOpen } = useOrganizationUIStore((s) => s);

  const addMutation = useAddOrganizationMutation();
  const updateMutation = useUpdateOrganizationMutation();
  const { data: org } = useOrganizationQuery(orgId);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (isEditOrgOpen && org) {
      reset({
        name: org.name || "",
        description: org.description || "",
        type: (org.type as "Startup" | "Company" | "Agency" | undefined) || "Company",
        location: org.location || "",
        logoUrl: org.logoUrl || "",
      });
    } else if (isEditOrgOpen) {
      reset({
        type: "Company",
      });
    }
  }, [isEditOrgOpen, org, reset]);

  if (!isEditOrgOpen) return null;

  const isCreating = !org?.id;
  const targetId = org?.id || orgId;

  const onSubmit = (data: FormValues) => {
    if (!isCreating && targetId && targetId !== "mine") {
      updateMutation.mutate(
        { id: targetId, payload: data },
        { onSuccess: () => setEditOrgOpen(false) },
      );
    } else {
      addMutation.mutate(data, { onSuccess: () => setEditOrgOpen(false) });
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setEditOrgOpen(false)}
          className="absolute inset-0 bg-black/60 backdrop-blur-md"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white dark:bg-zinc-950 rounded-[2rem] shadow-2xl w-full max-w-lg relative z-10 overflow-hidden border border-border/50"
        >
          {/* Header */}
          <div className="p-8 pb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
               <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                  <Building2 size={24} />
               </div>
               <div>
                  <h2 className="text-2xl font-black text-foreground tracking-tight">
                    {isCreating ? "Сохтани ширкат" : "Таҳрири ширкат"}
                  </h2>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Workspace Ширкат</p>
               </div>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setEditOrgOpen(false)}
              className="rounded-xl hover:bg-secondary transition-all"
            >
              <X size={20} />
            </Button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-8 pt-4 space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2 pl-1">
                  <span className="w-1 h-1 rounded-full bg-primary" /> Номи ширкат
                </label>
                <div className="relative group">
                  <Input
                    {...register("name")}
                    placeholder="TechSomon LLC"
                    className="h-12 rounded-xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all pl-4 text-sm font-medium"
                  />
                  {errors.name && (
                    <p className="text-rose-500 text-[10px] font-black uppercase mt-1 pl-1">
                       {errors.name.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2 pl-1">
                     <span className="w-1 h-1 rounded-full bg-primary" /> Навъ
                  </label>
                  <select
                    {...register("type")}
                    className="w-full h-12 rounded-xl bg-secondary/30 border-border/50 border px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 appearance-none bg-no-repeat bg-[right_1rem_center] bg-[length:1em_1em] dark:bg-zinc-900/50"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='C19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")` }}
                  >
                    <option value="Company">Company</option>
                    <option value="Startup">Startup</option>
                    <option value="Agency">Agency</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2 pl-1">
                     <span className="w-1 h-1 rounded-full bg-primary" /> Макон
                  </label>
                  <div className="relative">
                    <Input
                      {...register("location")}
                      placeholder="Душанбе"
                      className="h-12 rounded-xl bg-secondary/30 border-border/50 pl-4 text-sm font-medium"
                    />
                    <MapPin size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground/40" />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2 pl-1">
                   <span className="w-1 h-1 rounded-full bg-primary" /> Дар бораи ширкат
                </label>
                <Textarea
                  {...register("description")}
                  rows={4}
                  placeholder="Маълумот дар бораи ширкат..."
                  className="rounded-2xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm font-medium min-h-[120px] p-4"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2 pl-1">
                   <span className="w-1 h-1 rounded-full bg-primary" /> Logo URL
                </label>
                <div className="relative">
                  <Input
                    {...register("logoUrl")}
                    placeholder="https://example.com/logo.png"
                    className="h-12 rounded-xl bg-secondary/30 border-border/50 pl-4 text-sm font-medium pr-10"
                  />
                  <ImageIcon size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground/40" />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-border/50">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setEditOrgOpen(false)}
                className="h-12 rounded-2xl px-6 font-black text-xs uppercase tracking-widest hover:bg-secondary"
              >
                Бекор кардан
              </Button>
              <Button
                type="submit"
                disabled={updateMutation.isPending || addMutation.isPending}
                className="h-12 rounded-2xl px-8 bg-primary text-primary-foreground font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all"
              >
                {updateMutation.isPending || addMutation.isPending ? (
                   <RefreshCcw size={18} className="animate-spin" />
                ) : (
                   <span className="flex items-center gap-2">
                      <CheckCircle2 size={18} /> Сабт кардан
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
