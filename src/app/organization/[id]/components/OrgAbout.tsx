"use client";

import { 
  Building2, 
  Globe, 
  Users, 
  MapPin, 
  Calendar,
  Info,
  Quote,
  Target,
  Sparkles
} from "lucide-react";
import { useOrganizationQuery } from "@/src/hooks/useOrganizationQueries";
import { motion } from "framer-motion";

interface OrgAboutProps {
  orgId: string;
}

export function OrgAbout({ orgId }: OrgAboutProps) {
  const { data: org, isLoading } = useOrganizationQuery(orgId);

  if (isLoading) {
    return (
      <div className="aj-card p-10 animate-pulse space-y-6">
        <div className="h-8 bg-muted w-64 rounded-xl" />
        <div className="h-32 bg-muted w-full rounded-2xl" />
        <div className="grid grid-cols-3 gap-4">
           {[1,2,3].map(i => <div key={i} className="h-16 bg-muted rounded-xl" />)}
        </div>
      </div>
    );
  }

  const details = [
    { icon: Globe, label: "Вебсайт", value: org?.website || "www.example.tj", color: "text-blue-500", bg: "bg-blue-500/10" },
    { icon: Building2, label: "Соҳа", value: org?.type || "Технология", color: "text-purple-500", bg: "bg-purple-500/10" },
    { icon: Users, label: "Андоза", value: org?.employeeCount || "50-100 коргар", color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { icon: MapPin, label: "Марказ", value: org?.location || "Душанбе, ТҶ", color: "text-rose-500", bg: "bg-rose-500/10" },
    { icon: Calendar, label: "Таъсис", value: org?.foundedDate || "2015", color: "text-orange-500", bg: "bg-orange-500/10" },
    { icon: Target, label: "Мақсад", value: "Инноватсия", color: "text-cyan-500", bg: "bg-cyan-500/10" },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="aj-card overflow-hidden group border-border/40"
    >
      {/* Decorative Top Accent */}
      <div className="h-1.5 w-full bg-linear-to-r from-primary/40 via-primary to-primary/40" />
      
      <div className="p-8 md:p-12 space-y-12">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-[1.5rem] bg-primary/10 flex items-center justify-center text-primary shadow-inner rotate-3 group-hover:rotate-0 transition-transform duration-500">
              <Info size={32} />
            </div>
            <div>
              <h2 className="text-3xl font-black text-foreground tracking-tighter">Дар бораи ширкат</h2>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-[0.3em] mt-1 flex items-center gap-2">
                <Sparkles size={12} className="text-primary" /> Маълумоти расмӣ ва техникӣ
              </p>
            </div>
          </div>
        </div>

        {/* Philosophy / Description Section */}
        <div className="relative">
          <div className="absolute -top-4 -left-4 text-primary/5 opacity-50">
            <Quote size={80} fill="currentColor" />
          </div>
          <div className="relative z-10 pl-4">
            <p className="text-xl md:text-2xl font-bold text-foreground leading-[1.6] tracking-tight">
              {org?.description || "Маълумоти муфассал дар бораи ин ширкат ҳанӯз илова нашудааст. Мо як ширкати инноватсионӣ ҳастем, ки ба рушди ҷомеа ва технологӣ тамаркуз мекунем."}
            </p>
          </div>
        </div>

        {/* Technical Specification Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
          {details.map((item, idx) => (
            <motion.div 
              key={item.label}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 + idx * 0.05 }}
              className="relative p-6 rounded-[2rem] bg-secondary/20 border border-border/50 hover:border-primary/30 transition-all hover:bg-white hover:shadow-2xl hover:shadow-primary/5 group/item overflow-hidden"
            >
              {/* Inner Glow */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-12 -mt-12 blur-2xl group-hover/item:bg-primary/10 transition-colors" />
              
              <div className="relative z-10 flex flex-col gap-4">
                <div className={`w-12 h-12 rounded-2xl ${item.bg} ${item.color} flex items-center justify-center shadow-xs group-hover/item:scale-110 transition-transform`}>
                  <item.icon size={22} strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-2">{item.label}</p>
                  <p className="font-bold text-foreground text-sm tracking-tight line-clamp-1">{item.value}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Footer Decoration */}
      <div className="px-12 py-6 bg-secondary/10 border-t border-border/30 flex items-center justify-between">
         <div className="flex gap-2">
            {[1,2,3].map(i => (
              <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary/30" />
            ))}
         </div>
         <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Verified Organization Profile</p>
      </div>
    </motion.div>
  );
}
