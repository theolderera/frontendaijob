"use client";

import { Button } from "@/components/ui/button";
import { useOrganizationQuery } from "@/src/hooks/useOrganizationQueries";
import { useOrganizationUIStore } from "@/src/store/useOrganizationUIStore";
import { 
  Edit2, 
  MapPin, 
  Globe, 
  Users, 
  CheckCircle2, 
  Plus,
  Mail,
  MoreHorizontal,
  ExternalLink
} from "lucide-react";
import { motion } from "framer-motion";

interface OrgHeaderProps {
  orgId: string;
  isOwner: boolean;
}

export function OrgHeader({ orgId, isOwner }: OrgHeaderProps) {
  const { data: org, isLoading } = useOrganizationQuery(orgId);
  const setEditOrgOpen = useOrganizationUIStore((s) => s.setEditOrgOpen);

  if (isLoading) {
    return (
      <div className="aj-card overflow-hidden animate-pulse">
        <div className="h-48 bg-muted" />
        <div className="p-8 h-32" />
      </div>
    );
  }

  const name = org?.name || "Номи ширкат номаълум";
  const type = org?.type || "Навъи ширкат";
  const location = org?.location || "Тоҷикистон";
  const logoUrl = org?.logoUrl || "https://img.freepik.com/free-vector/building-concept-illustration_114360-192.jpg";
  const bannerUrl = org?.bannerUrl || null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="aj-card overflow-hidden border-none shadow-2xl shadow-primary/5"
    >
      {/* Banner Area */}
      <div className="h-64 relative group overflow-hidden">
        {bannerUrl ? (
          <img
            src={bannerUrl}
            alt=""
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-linear-to-br from-primary/20 via-primary/10 to-secondary" />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/20 to-transparent" />
        
        {isOwner && (
          <Button variant="secondary" size="sm" className="absolute top-4 right-4 bg-white/20 backdrop-blur-md border-white/30 text-white hover:bg-white/30">
            <Edit2 size={14} className="mr-2" /> Тағйири баннер
          </Button>
        )}
      </div>

      <div className="px-8 pb-8 relative">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 -mt-16 sm:-mt-20 relative z-10">
          <div className="flex flex-col md:flex-row items-end gap-6">
             <motion.div 
               initial={{ scale: 0.8, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               className="w-32 h-32 sm:w-40 sm:h-40 bg-white p-2 rounded-3xl shadow-2xl border-4 border-background overflow-hidden flex items-center justify-center relative"
             >
                <img src={logoUrl} alt={name} className="w-full h-full object-cover rounded-2xl" />
                <div className="absolute bottom-2 right-2 bg-emerald-500 text-white p-1 rounded-full border-2 border-white shadow-lg">
                   <CheckCircle2 size={16} />
                </div>
             </motion.div>

             <div className="pb-2 space-y-2 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-2">
                   <h1 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight">{name}</h1>
                   <div className="hidden sm:flex items-center gap-1 bg-primary/10 text-primary px-2 py-0.5 rounded-lg text-xs font-black uppercase tracking-wider">
                      Verified
                   </div>
                </div>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-2 text-muted-foreground font-bold text-sm sm:text-base">
                   <span className="text-primary font-black uppercase tracking-widest text-xs">{type}</span>
                   <span className="flex items-center gap-1.5"><MapPin size={16} className="text-primary/60" /> {location}</span>
                   {org?.employeeCount && (
                     <span className="flex items-center gap-1.5"><Users size={16} className="text-primary/60" /> {org.employeeCount.toLocaleString()} кормандон</span>
                   )}
                </div>
             </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {isOwner ? (
              <Button 
                onClick={() => setEditOrgOpen(true)}
                className="flex-1 md:flex-none h-12 rounded-2xl bg-secondary hover:bg-secondary/80 text-foreground font-black px-6 shadow-lg shadow-black/5"
              >
                <Edit2 size={18} className="mr-2" /> Таҳрири саҳифа
              </Button>
            ) : (
              <>
                <Button className="flex-1 md:flex-none h-12 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black px-8 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]">
                  <Plus size={18} className="mr-2" /> Пайравӣ
                </Button>
                <Button variant="outline" className="h-12 w-12 rounded-2xl border-border hover:bg-muted p-0 shrink-0">
                  <Mail size={18} />
                </Button>
              </>
            )}
            <Button variant="outline" className="h-12 w-12 rounded-2xl border-border hover:bg-muted p-0 shrink-0">
               <MoreHorizontal size={18} />
            </Button>
          </div>
        </div>

        {/* Quick Links / Stats Bar */}
        <div className="mt-10 flex flex-wrap items-center gap-6 pt-8 border-t border-border/60">
           {org?.website && (
             <>
               <a href={org.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm font-bold text-muted-foreground hover:text-primary transition-colors group">
                  <Globe size={16} className="text-primary/60 group-hover:text-primary" />
                  <span>Вебсайт</span>
                  <ExternalLink size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
               </a>
               <div className="h-1.5 w-1.5 rounded-full bg-border" />
             </>
           )}
           <div className="flex items-center gap-1.5 text-sm font-bold text-muted-foreground hover:text-primary transition-colors cursor-pointer group">
              <Mail size={16} className="text-primary/60 group-hover:text-primary" />
              <span>Тамос</span>
           </div>
        </div>
      </div>
    </motion.div>
  );
}
