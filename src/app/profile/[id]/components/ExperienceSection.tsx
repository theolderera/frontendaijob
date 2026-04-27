"use client";

import { useExperienceQuery, useDeleteExperienceMutation } from "@/src/hooks/useProfileQueries";
import { useProfileUIStore } from "@/src/store/useProfileUIStore";
import { Plus, Edit2, Trash2, Briefcase, Calendar, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";

interface ExperienceSectionProps {
  userId: number;
  isOwner: boolean;
}

export function ExperienceSection({ userId, isOwner }: ExperienceSectionProps) {
  const { data: experiences, isLoading } = useExperienceQuery(userId);
  const deleteMutation = useDeleteExperienceMutation();
  const setEditExperienceOpen = useProfileUIStore((s) => s.setEditExperienceOpen);
  const t = useTranslations("Profile");
  const c = useTranslations("Common");
  const locale = useLocale();

  if (isLoading) {
    return (
      <div className="aj-card p-8 animate-pulse space-y-6">
        <div className="h-6 bg-muted w-1/4 rounded mb-8" />
        {[1, 2].map(i => (
          <div key={i} className="flex gap-4">
             <div className="w-12 h-12 rounded-xl bg-muted shrink-0" />
             <div className="space-y-2 flex-1">
                <div className="h-4 bg-muted w-1/3 rounded" />
                <div className="h-3 bg-muted w-1/4 rounded" />
             </div>
          </div>
        ))}
      </div>
    );
  }

  const formatExperienceDate = (date: string) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString(locale === "en" ? "en-US" : "tg-TJ", { month: "short", year: "numeric" });
  };

  return (
    <div className="aj-card p-8">
      <div className="flex items-center justify-between mb-8">
         <div>
            <h2 className="text-xl font-black text-foreground">{t("experience")}</h2>
            <p className="text-xs text-muted-foreground mt-1">{t("experience_desc")}</p>
         </div>
         {isOwner && (
           <Button 
             onClick={() => setEditExperienceOpen(true)}
             variant="outline" 
             size="sm" 
             className="rounded-xl font-bold border-primary/20 text-primary hover:bg-primary hover:text-white transition-all"
           >
             <Plus className="w-4 h-4 mr-2" /> {t("add")}
           </Button>
         )}
      </div>

      <div className="space-y-8">
        {(!experiences || experiences.length === 0) ? (
          <div className="py-10 text-center border-2 border-dashed border-muted rounded-3xl">
             <Briefcase size={40} className="text-muted-foreground/20 mx-auto mb-3" />
             <p className="text-muted-foreground text-sm font-medium">{t("no_experience")}</p>
          </div>
        ) : (
          <div className="relative space-y-8 before:absolute before:inset-0 before:ml-[23px] before:w-0.5 before:bg-linear-to-b before:from-primary/20 before:via-primary/5 before:to-transparent">
             {experiences.map((exp: any, index: number) => (
               <motion.div 
                 key={exp.id}
                 initial={{ opacity: 0, x: -10 }}
                 animate={{ opacity: 1, x: 0 }}
                 transition={{ delay: index * 0.1 }}
                 className="relative pl-14 group"
               >
                 {/* Timeline Node */}
                 <div className="absolute left-0 top-1 w-12 h-12 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300 shadow-sm z-10">
                    <Briefcase size={20} />
                 </div>

                 <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                       <h4 className="text-lg font-bold text-foreground leading-tight group-hover:text-primary transition-colors">
                          {exp.title}
                       </h4>
                       <div className="flex items-center gap-2 mt-1 font-semibold text-foreground/80">
                          <span>{exp.company}</span>
                          <span className="w-1 h-1 rounded-full bg-muted-foreground/40" />
                          <span className="text-muted-foreground text-xs">{c("full_time")}</span>
                       </div>
                       
                       <div className="flex flex-wrap items-center gap-x-4 mt-3 text-xs text-muted-foreground font-medium">
                          <div className="flex items-center gap-1.5">
                             <Calendar size={12} className="text-primary/60" />
                             {formatExperienceDate(exp.startDate)} — {exp.endDate ? formatExperienceDate(exp.endDate) : t("present")}
                          </div>
                          {exp.location && (
                             <div className="flex items-center gap-1.5">
                                <MapPin size={12} className="text-primary/60" />
                                {exp.location}
                             </div>
                          )}
                       </div>

                       {exp.description && (
                         <p className="mt-4 text-sm text-muted-foreground leading-relaxed max-w-2xl bg-muted/20 p-4 rounded-2xl border border-border/40">
                            {exp.description}
                         </p>
                       )}
                    </div>

                    {isOwner && (
                       <div className="flex items-center gap-1 sm:opacity-0 group-hover:opacity-100 transition-all shrink-0">
                          <Button 
                             onClick={() => setEditExperienceOpen(true, exp.id)}
                             variant="ghost" 
                             size="icon" 
                             className="h-9 w-9 rounded-xl hover:bg-primary/10 hover:text-primary"
                          >
                             <Edit2 size={16} />
                          </Button>
                          <Button 
                             onClick={() => deleteMutation.mutate(exp.id)}
                             disabled={deleteMutation.isPending}
                             variant="ghost" 
                             size="icon" 
                             className="h-9 w-9 rounded-xl hover:bg-red-50 hover:text-red-500"
                          >
                             <Trash2 size={16} />
                          </Button>
                       </div>
                    )}
                 </div>
               </motion.div>
             ))}
          </div>
        )}
      </div>
    </div>
  );
}

