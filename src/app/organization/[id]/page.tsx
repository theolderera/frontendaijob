"use client";

import { use } from "react";
import { useOrganizationQuery } from "@/src/hooks/useOrganizationQueries";
import { useAuthStore } from "@/src/store/useAuthStore";
import { OrgHeader } from "./components/OrgHeader";
import { OrgAbout } from "./components/OrgAbout";
import { OrgJobs } from "./components/OrgJobs";
import { OrgPosts } from "./components/OrgPosts";

import { EditOrgModal } from "./components/modals/EditOrgModal";
import { AddJobModal } from "./components/modals/AddJobModal";
import { AddPostModal } from "./components/modals/AddPostModal";
import { motion } from "framer-motion";

export default function OrganizationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const authUser = useAuthStore((s) => s.user);

  // Fetch org data to establish the numeric ID or see if we are owner
  const { data: org } = useOrganizationQuery(id);

  // Owner if navigated via /mine OR if the logged-in user owns this org
  const isOwner = id === "mine" || (!!authUser && !!org && authUser.id === org.ownerId);

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-8 space-y-8 relative">
      {/* Workspace Context (Quick info row) */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between px-2"
      >
        <div className="flex items-center gap-3">
           <div className="w-2 h-8 bg-primary rounded-full" />
           <div>
              <h2 className="text-sm font-black text-muted-foreground uppercase tracking-widest">Workspace Ширкат</h2>
              <p className="text-xs font-bold text-muted-foreground/60 tracking-tight">Идоракунии профил ва имкониятҳо</p>
           </div>
        </div>
        {isOwner && (
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex bg-primary/5 text-primary text-[10px] font-black px-2 py-1 rounded-lg border border-primary/10">OWNER ACCESS</span>
          </div>
        )}
      </motion.div>

      <OrgHeader orgId={id} isOwner={isOwner} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Main Content: About & Posts */}
        <div className="lg:col-span-8 space-y-10">
          <OrgAbout orgId={id} />
          
          <div className="pt-4">
            <OrgPosts orgId={id} isOwner={isOwner} numericOrgId={org?.id} />
          </div>
        </div>

        {/* Sidebar: Jobs & Stats */}
        <div className="lg:col-span-4 space-y-10">
          <OrgJobs isOwner={isOwner} numericOrgId={org?.id} />
          
          <div className="aj-card p-6 bg-secondary/30 border-dashed border-2 border-border/50">
             <h3 className="font-black text-foreground mb-4">Аналитикаи кӯтоҳ</h3>
             <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                   <span className="text-muted-foreground font-bold">Бинед дар 7 рӯз:</span>
                   <span className="text-primary font-black">+24%</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                   <span className="text-muted-foreground font-bold">Аризаҳои нав:</span>
                   <span className="text-foreground font-black">12</span>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Modals placed outside layout flow */}
      <EditOrgModal orgId={id} />
      <AddJobModal orgId={id} />
      <AddPostModal orgId={id} />
    </div>
  );
}
