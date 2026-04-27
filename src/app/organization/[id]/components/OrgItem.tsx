"use client";

import { Building2, MapPin, Briefcase, ChevronRight, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import Link from "next/link";

interface OrgItemProps {
  organization: {
    id: number;
    name: string;
    description?: string | null;
    type?: string | null;
    location?: string | null;
    logoUrl?: string | null;
  };
}

export function OrgItem({ organization }: OrgItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="aj-card overflow-hidden group hover:border-primary/40 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/5"
    >
      <div className="p-8 flex flex-col md:flex-row gap-8 items-start md:items-center">
        {/* Logo Container */}
        <div className="relative">
          <div className="w-24 h-24 rounded-3xl bg-secondary/50 flex items-center justify-center p-4 border border-border group-hover:scale-105 transition-transform duration-500 overflow-hidden">
            {organization.logoUrl ? (
              <img
                src={organization.logoUrl}
                alt={organization.name}
                className="w-full h-full object-contain"
              />
            ) : (
              <Building2 className="w-12 h-12 text-primary/40" />
            )}
          </div>
          <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white border-4 border-background shadow-lg">
            <span className="text-[10px] font-black">{organization.name[0]}</span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-4">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h3 className="text-2xl font-black text-foreground tracking-tight group-hover:text-primary transition-colors">
                {organization.name}
              </h3>
              <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest border border-primary/20">
                {organization.type || "Ширкат"}
              </span>
            </div>
            
            <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-muted-foreground uppercase tracking-widest">
              <div className="flex items-center gap-1.5">
                <MapPin size={14} className="text-primary/60" />
                {organization.location || "Тоҷикистон"}
              </div>
              <div className="w-1.5 h-1.5 rounded-full bg-border" />
              <div className="flex items-center gap-1.5">
                <Users size={14} className="text-primary/60" />
                <span>50+ Кормандон</span>
              </div>
              <div className="w-1.5 h-1.5 rounded-full bg-border" />
              <div className="flex items-center gap-1.5">
                <Briefcase size={14} className="text-primary/60" />
                <span>12 Ҷойи холӣ</span>
              </div>
            </div>
          </div>

          <p className="text-muted-foreground font-medium text-base line-clamp-2 max-w-2xl leading-relaxed">
            {organization.description || "Ин ширкат ҳанӯз тавсифи худро илова накардааст."}
          </p>
        </div>

        {/* Action */}
        <div className="shrink-0 md:pl-4">
          <Link href={`/organization/${organization.id}`}>
            <Button
              className="h-14 px-8 rounded-2xl bg-secondary hover:bg-primary hover:text-white transition-all font-black text-xs uppercase tracking-widest group/btn"
            >
              Пайваст шудан
              <ChevronRight size={18} className="ml-2 group-hover/btn:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Decorative Gradient Background */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-linear-to-bl from-primary/5 via-transparent to-transparent -mr-32 -mt-32 blur-3xl pointer-events-none group-hover:from-primary/10 transition-colors" />
    </motion.div>
  );
}
