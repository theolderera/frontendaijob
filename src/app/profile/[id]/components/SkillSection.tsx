"use client";

import { useSkillsQuery, useDeleteSkillMutation } from "@/src/hooks/useProfileQueries";
import { useProfileUIStore } from "@/src/store/useProfileUIStore";
import { Plus, X, Sparkles, Zap, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

interface SkillSectionProps {
  userId: number;
  isOwner: boolean;
}

export function SkillSection({ userId, isOwner }: SkillSectionProps) {
  const { data: skills, isLoading } = useSkillsQuery(userId);
  const deleteMutation = useDeleteSkillMutation();
  const setAddSkillOpen = useProfileUIStore((s) => s.setAddSkillOpen);
  const t = useTranslations("Profile");

  if (isLoading) {
    return (
      <div className="aj-card p-8 animate-pulse">
        <div className="h-6 bg-muted w-1/4 rounded mb-6" />
        <div className="flex flex-wrap gap-2">
           {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-8 bg-muted w-20 rounded-full" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="aj-card p-8">
      <div className="flex items-center justify-between mb-8">
         <div>
            <h2 className="text-xl font-black text-foreground">{t("skills")}</h2>
            <p className="text-xs text-muted-foreground mt-1">{t("skills_desc")}</p>
         </div>
         {isOwner && (
           <Button 
             onClick={() => setAddSkillOpen(true)}
             variant="outline" 
             size="sm" 
             className="rounded-xl font-bold border-primary/20 text-primary hover:bg-primary hover:text-white transition-all"
           >
             <Plus className="w-4 h-4 mr-2" /> {t("add")}
           </Button>
         )}
      </div>

      <div className="flex flex-wrap gap-3">
        {(!skills || skills.length === 0) ? (
          <div className="w-full py-10 text-center border-2 border-dashed border-muted rounded-3xl">
             <Zap size={40} className="text-muted-foreground/20 mx-auto mb-3" />
             <p className="text-muted-foreground text-sm font-medium">{t("no_skills")}</p>
          </div>
        ) : (
          skills.map((skillItem: any, index: number) => (
            <motion.div 
              key={skillItem.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="px-4 py-2 bg-primary/5 text-primary font-bold text-sm rounded-xl border border-primary/10 flex items-center gap-3 hover:bg-primary/10 hover:border-primary/20 transition-all cursor-default group shadow-sm"
            >
              <Award size={14} className="text-primary/60" />
              <span>{skillItem.skill?.name || "Skill"}</span>
              {isOwner && (
                <button 
                   onClick={() => deleteMutation.mutate({ userId, skillId: skillItem.skillId })}
                   disabled={deleteMutation.isPending}
                   className="hover:bg-red-500 hover:text-white rounded-md p-0.5 transition-colors sm:opacity-0 group-hover:opacity-100"
                >
                  <X size={12} />
                </button>
              )}
            </motion.div>
          ))
        )}
      </div>
      
      {skills && skills.length > 0 && (
        <div className="mt-8 pt-6 border-t border-border/60">
           <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
              <Sparkles size={14} className="text-amber-500" />
              <span>{t("skills_ai_tip")}</span>
           </div>
        </div>
      )}
    </div>
  );
}

