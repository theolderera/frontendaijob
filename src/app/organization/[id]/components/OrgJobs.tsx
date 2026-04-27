"use client";

import { Button } from "@/components/ui/button";
import { useOrgJobsQuery } from "@/src/hooks/useOrganizationQueries";
import { useOrganizationUIStore } from "@/src/store/useOrganizationUIStore";
import { 
  Briefcase, 
  Plus, 
  MapPin, 
  DollarSign, 
  Clock,
  ArrowRight
} from "lucide-react";
import { motion } from "framer-motion";

interface OrgJobsProps {
  isOwner: boolean;
  numericOrgId?: number;
}

export function OrgJobs({ isOwner, numericOrgId }: OrgJobsProps) {
  const { data: jobs, isLoading } = useOrgJobsQuery(numericOrgId);
  const setAddJobOpen = useOrganizationUIStore((s) => s.setAddJobOpen);

  if (isLoading) {
    return (
      <div className="aj-card p-6 animate-pulse space-y-4">
        <div className="h-6 bg-muted w-32 rounded" />
        <div className="space-y-3">
           <div className="h-20 bg-muted rounded-xl" />
           <div className="h-20 bg-muted rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="aj-card overflow-hidden">
      <div className="p-6 border-b border-border/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
           <Briefcase size={20} className="text-primary" />
           <h3 className="text-lg font-black text-foreground tracking-tight">Эълонҳои корӣ</h3>
        </div>
        {isOwner && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setAddJobOpen(true)}
            className="h-9 px-3 rounded-xl hover:bg-primary/5 text-primary font-black"
          >
            <Plus size={16} className="mr-1.5" /> Илова
          </Button>
        )}
      </div>

      <div className="p-4 space-y-3">
        {jobs && jobs.length > 0 ? (
          jobs.map((job: any, idx: number) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="group relative p-4 rounded-2xl bg-secondary/20 border border-border/50 hover:border-primary/20 hover:bg-white hover:shadow-xl hover:shadow-primary/5 transition-all cursor-pointer"
            >
              <div className="space-y-3">
                 <h4 className="font-black text-foreground group-hover:text-primary transition-colors leading-tight">{job.title}</h4>
                 
                 <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-black text-muted-foreground uppercase tracking-widest" title="Job Metadata">
                    <span className="flex items-center gap-1"><MapPin size={12} className="text-primary/60" /> {job.location || "ТҶ"}</span>
                    <span className="flex items-center gap-1"><Clock size={12} className="text-primary/60" /> {job.employmentType || "Full-time"}</span>
                    {job.salary && (
                      <span className="flex items-center gap-1 text-emerald-600">
                         <DollarSign size={12} /> {job.salary}
                      </span>
                    )}
                 </div>
              </div>
              
              <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                 <ArrowRight size={18} className="text-primary" />
              </div>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-10 space-y-2">
            <p className="text-sm font-bold text-muted-foreground">Ягон эълони корӣ ҳоло вуҷуд надорад.</p>
            {isOwner && (
               <Button variant="link" onClick={() => setAddJobOpen(true)} className="text-primary font-black text-xs">
                  Ҳамин ҳоло аввалинро илова кунед
               </Button>
            )}
          </div>
        )}

        {jobs && jobs.length > 3 && (
          <Button variant="ghost" className="w-full h-11 rounded-2xl text-primary font-black text-sm hover:bg-primary/5 mt-2">
            Дидани ҳамаи {jobs.length} эълон
          </Button>
        )}
      </div>
    </div>
  );
}
