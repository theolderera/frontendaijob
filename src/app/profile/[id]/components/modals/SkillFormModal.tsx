"use client";

import { useState } from "react";
import { useProfileUIStore } from "@/src/store/useProfileUIStore";
import { useAddSkillMutation } from "@/src/hooks/useProfileQueries";
import { Button } from "@/components/ui/button";
import api from "@/src/lib/axios";
import { Sparkles, Search, X, Loader2, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function SkillFormModal({ userId }: { userId: number }) {
  const { isAddSkillOpen, setAddSkillOpen } = useProfileUIStore();
  const addMutation = useAddSkillMutation();
  
  const [query, setQuery] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [results, setResults] = useState<any[]>([]);

  if (!isAddSkillOpen) return null;

  const handleSearch = async (val: string) => {
    setQuery(val);
    if (val.length < 2) {
      setResults([]);
      return;
    }
    try {
      const { data } = await api.get(`/Skill/search?name=${val}`);
      setResults(data.items || data.data?.items || data || []);
    } catch {
      setResults([]);
    }
  };

  const handleSelect = (skillId: number) => {
    addMutation.mutate({ userId, skillId }, {
      onSuccess: () => setAddSkillOpen(false)
    });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white dark:bg-zinc-950 rounded-[2rem] shadow-2xl w-full max-w-md p-8 border border-border/50 relative overflow-hidden"
        >
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-3">
               <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <Sparkles size={20} />
               </div>
               Иловаи маҳорат
            </h2>
            <Button variant="ghost" size="icon" onClick={() => setAddSkillOpen(false)} className="rounded-xl">
               <X size={20} />
            </Button>
          </div>
          
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 block pl-1">Ҷустуҷӯи маҳорат</label>
              <div className="relative group">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <input 
                  value={query}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full h-12 pl-12 pr-4 rounded-xl bg-secondary/30 border-border/50 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20" 
                  placeholder="Масалан: React.js" 
                />
              </div>
            </div>
  
            <div className="max-h-60 overflow-y-auto border border-border/50 rounded-2xl bg-secondary/10 custom-scrollbar">
              {results.length > 0 ? (
                <ul className="divide-y divide-border/40">
                  {results.map((skill) => (
                    <li key={skill.id}>
                      <button 
                        onClick={() => handleSelect(skill.id)}
                        className="w-full text-left p-4 hover:bg-primary/5 text-foreground font-bold text-sm transition-all flex items-center justify-between group"
                        disabled={addMutation.isPending}
                      >
                        {skill.name}
                        <div className="w-6 h-6 rounded-lg bg-primary/10 flex items-center justify-center text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                           <Plus size={14} />
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                query.length >= 2 && (
                  <div className="p-10 text-center space-y-3">
                    <Search size={32} className="mx-auto text-muted-foreground/30" />
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest leading-loose">Маҳорат ёфт нашуд</p>
                  </div>
                )
              )}
            </div>
  
            <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-border/50">
              <Button 
                variant="ghost" 
                onClick={() => setAddSkillOpen(false)}
                className="h-12 rounded-xl px-6 font-black text-xs uppercase tracking-widest hover:bg-secondary"
              >
                Бекор кардан
              </Button>
              {addMutation.isPending && (
                 <div className="flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest">
                    <Loader2 size={14} className="animate-spin" /> Сабт шуда истодааст...
                 </div>
              )}
            </div>
          </div>
          {/* Decorative background */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl pointer-events-none" />
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
