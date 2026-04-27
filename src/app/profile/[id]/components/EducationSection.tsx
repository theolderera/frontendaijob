"use client";

import { useEducationQuery, useDeleteEducationMutation } from "@/src/hooks/useProfileQueries";
import { useProfileUIStore } from "@/src/store/useProfileUIStore";
import { Plus, Edit2, Trash2, GraduationCap, Calendar, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

interface EducationSectionProps {
  userId: number;
  isOwner: boolean;
}

export function EducationSection({ userId, isOwner }: EducationSectionProps) {
  const { data: educationList, isLoading } = useEducationQuery(userId);
  const deleteMutation = useDeleteEducationMutation();
  const setEditEducationOpen = useProfileUIStore((s) => s.setEditEducationOpen);
  const t = useTranslations("Profile");

  if (isLoading) {
    return (
      <div className="aj-card p-8 animate-pulse space-y-6">
        <div className="h-6 bg-muted w-1/4 rounded mb-8" />
        {[1].map(i => (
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

  return (
    <div className="aj-card p-8">
      <div className="flex items-center justify-between mb-8">
         <div>
            <h2 className="text-xl font-black text-foreground">{t("education")}</h2>
            <p className="text-xs text-muted-foreground mt-1">{t("education_desc")}</p>
         </div>
         {isOwner && (
           <Button 
             onClick={() => setEditEducationOpen(true)}
             variant="outline" 
             size="sm" 
             className="rounded-xl font-bold border-primary/20 text-primary hover:bg-primary hover:text-white transition-all"
           >
             <Plus className="w-4 h-4 mr-2" /> {t("add")}
           </Button>
         )}
      </div>

      <div className="space-y-8">
        {(!educationList || educationList.length === 0) ? (
          <div className="py-10 text-center border-2 border-dashed border-muted rounded-3xl">
             <GraduationCap size={40} className="text-muted-foreground/20 mx-auto mb-3" />
             <p className="text-muted-foreground text-sm font-medium">{t("no_education")}</p>
          </div>
        ) : (
          <div className="space-y-8 relative before:absolute before:inset-0 before:ml-[23px] before:w-0.5 before:bg-linear-to-b before:from-primary/20 before:via-primary/5 before:to-transparent">
             {educationList.map((edu: any, index: number) => (
               <motion.div 
                 key={edu.id}
                 initial={{ opacity: 0, x: -10 }}
                 animate={{ opacity: 1, x: 0 }}
                 transition={{ delay: index * 0.1 }}
                 className="relative pl-14 group"
               >
                 {/* Icon Node */}
                 <div className="absolute left-0 top-1 w-12 h-12 rounded-2xl bg-secondary/50 border border-border/50 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300 shadow-sm z-10">
                    <GraduationCap size={20} />
                 </div>

                 <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                       <h4 className="text-lg font-bold text-foreground leading-tight group-hover:text-primary transition-colors">
                          {edu.institution}
                       </h4>
                       <div className="flex items-center gap-2 mt-1 font-semibold text-foreground/80">
                          <BookOpen size={14} className="text-primary/60" />
                          <span>{edu.degree}{edu.field ? ` · ${edu.field}` : ""}</span>
                       </div>

                       <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground font-medium">
                          <Calendar size={12} className="text-primary/60" />
                          <span>{edu.startDate || "N/A"} — {edu.endDate || t("present")}</span>
                       </div>
                    </div>

                    {isOwner && (
                       <div className="flex items-center gap-1 sm:opacity-0 group-hover:opacity-100 transition-all shrink-0">
                          <Button 
                             onClick={() => setEditEducationOpen(true, edu.id)}
                             variant="ghost" 
                             size="icon" 
                             className="h-9 w-9 rounded-xl hover:bg-primary/10 hover:text-primary"
                          >
                             <Edit2 size={16} />
                          </Button>
                          <Button 
                             onClick={() => deleteMutation.mutate(edu.id)}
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

