"use client";

import { useAuthStore } from "@/src/store/useAuthStore";
import { useParams } from "next/navigation";
import { useProfileQuery, useExperienceQuery, useEducationQuery, useSkillsQuery } from "@/src/hooks/useProfileQueries";
import { ProfileHeader } from "./components/ProfileHeader";
import { ExperienceSection } from "./components/ExperienceSection";
import { EducationSection } from "./components/EducationSection";
import { SkillSection } from "./components/SkillSection";
import { EditBasicProfileModal } from "./components/modals/EditBasicProfileModal";
import { ExperienceFormModal } from "./components/modals/ExperienceFormModal";
import { EducationFormModal } from "./components/modals/EducationFormModal";
import { SkillFormModal } from "./components/modals/SkillFormModal";
import { useProfileUIStore } from "@/src/store/useProfileUIStore";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  TrendingUp,
  Users,
  Eye,
  CircleUser,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export default function ProfilePage() {
  const params = useParams();
  const authUser = useAuthStore((s) => s.user);
  
  const profileUserId = params.id === "me" ? authUser?.id : Number(params.id);
  const isOwner = authUser?.id === profileUserId;

  const { data: profile, isLoading } = useProfileQuery(profileUserId);
  const { data: experiences } = useExperienceQuery(profileUserId);
  const { data: educationList } = useEducationQuery(profileUserId);
  const { data: skills } = useSkillsQuery(profileUserId);
  const t = useTranslations("Profile");
  const { setEditBasicOpen } = useProfileUIStore();

  const completeness = (() => {
    let pct = 0;
    if (profile) pct += 20;
    if (profile?.bio) pct += 20;
    if (profile?.avatarUrl) pct += 20;
    if (experiences && experiences.length > 0) pct += 20;
    if (educationList && educationList.length > 0) pct += 20;
    return pct;
  })();

  if (!profileUserId && !isLoading) {
    return (
      <div className="aj-page flex flex-col items-center justify-center py-20">
         <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-6">
            <CircleUser size={40} className="text-muted-foreground" />
         </div>
         <h2 className="text-2xl font-bold">{t("user_not_found")}</h2>
         <p className="text-muted-foreground">{t("please_login")}</p>
      </div>
    );
  }

  return (
    <div className="aj-page py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Main Profile Info (Left/Middle Column) */}
        <div className="lg:col-span-8 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <ProfileHeader userId={profileUserId!} isOwner={isOwner} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <ExperienceSection userId={profileUserId!} isOwner={isOwner} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <EducationSection userId={profileUserId!} isOwner={isOwner} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <SkillSection userId={profileUserId!} isOwner={isOwner} />
          </motion.div>
        </div>

        {/* Sidebar Info (Right Column) */}
        <aside className="lg:col-span-4 space-y-6">
          {isOwner && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="aj-card p-6"
            >
              <div className="flex items-center justify-between mb-4">
                 <h3 className="font-bold text-sm uppercase tracking-widest text-muted-foreground">{t("profile_completeness")}</h3>
                 <span className="text-xs font-black text-primary bg-primary/10 px-2 py-1 rounded-full">{completeness}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden mb-6">
                 <div className={`h-full bg-primary transition-all duration-1000 ${completeness >= 100 ? "w-full" : completeness >= 80 ? "w-4/5" : completeness >= 60 ? "w-3/5" : completeness >= 40 ? "w-2/5" : completeness >= 20 ? "w-1/5" : "w-0"}`} />
              </div>
              <p className="text-sm text-muted-foreground mb-6">{t("complete_profile_helps")} <span className="text-foreground font-bold italic">{t("2_times_more")}</span> {t("helps")}</p>
              <Button
                className="w-full rounded-xl font-bold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
                onClick={() => setEditBasicOpen(true)}
              >
                <Sparkles className="w-4 h-4 mr-2" /> {t("complete_profile_btn")}
              </Button>
            </motion.div>
          )}

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="aj-card p-6"
          >
            <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
               <TrendingUp size={20} className="text-primary" /> {t("profile_analytics")}
            </h3>
            <div className="grid grid-cols-2 gap-4">
               <div className="p-4 rounded-2xl bg-muted/30 border border-border/50">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                     <Eye size={14} /> <span className="text-[10px] font-bold uppercase">{t("viewers")}</span>
                  </div>
                  <div className="text-xl font-black text-foreground">124</div>
                  <div className="text-[10px] text-emerald-500 font-bold">+12% {t("this_week")}</div>
               </div>
               <div className="p-4 rounded-2xl bg-muted/30 border border-border/50">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                     <Users size={14} /> <span className="text-[10px] font-bold uppercase">{t("connections")}</span>
                  </div>
                  <div className="text-xl font-black text-foreground">482</div>
                  <div className="text-[10px] text-muted-foreground font-medium">{t("expand")}</div>
               </div>
            </div>
            <Button variant="ghost" className="w-full mt-4 text-xs font-bold text-muted-foreground hover:text-primary rounded-xl">
               {t("see_all_analytics")}
            </Button>
          </motion.div>

          {/* Verification Badge (AI-JOB Exclusive) */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="aj-card p-6 border-primary/20 bg-primary/[0.02]"
          >
            <div className="flex gap-4">
               <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <ShieldCheck size={24} />
               </div>
               <div>
                  <h4 className="font-bold text-foreground">AI-Verify</h4>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{t("verify_profile_desc")}</p>
                  <Button variant="link" className="p-0 h-auto text-xs font-bold mt-3 text-primary">{t("start_now")}</Button>
               </div>
            </div>
          </motion.div>
        </aside>
      </div>

      <EditBasicProfileModal userId={profileUserId!} profileId={profile?.id} />
      <ExperienceFormModal userId={profileUserId!} />
      <EducationFormModal userId={profileUserId!} />
      <SkillFormModal userId={profileUserId!} />
    </div>
  );
}

