"use client";

import { Button } from "@/components/ui/button";
import { Plus, Building2, RefreshCcw, LayoutGrid, Search, ChevronLeft, ChevronRight as ChevronRightIcon } from "lucide-react";
import { useAllOrganizationsQuery, Organization } from "@/src/hooks/useOrganizationQueries";
import { useOrganizationUIStore } from "@/src/store/useOrganizationUIStore";
import { OrgItem } from "./OrgItem";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/src/lib/utils";

interface OrgPostsProps {
  orgId: string;
  isOwner: boolean;
  numericOrgId?: number;
}

export function OrgPosts({ isOwner }: OrgPostsProps) {
  const { data: organizations, isLoading: isLoadingOrgs } = useAllOrganizationsQuery();
  const setAddPostOpen = useOrganizationUIStore((s) => s.setAddPostOpen);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const orgList = useMemo(() => {
    const list = Array.isArray(organizations) ? organizations : [];
    if (!searchQuery.trim()) return list;
    
    const query = searchQuery.toLowerCase();
    return list.filter(org => 
      org.name?.toLowerCase().includes(query) || 
      org.location?.toLowerCase().includes(query) ||
      org.description?.toLowerCase().includes(query)
    );
  }, [organizations, searchQuery]);

  const totalPages = Math.ceil(orgList.length / itemsPerPage);
  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return orgList.slice(start, start + itemsPerPage);
  }, [orgList, currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  if (isLoadingOrgs) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-6">
        <div className="relative">
          <RefreshCcw size={48} className="animate-spin text-primary/30" />
          <LayoutGrid
            size={24}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary animate-pulse"
          />
        </div>
        <div className="text-center space-y-2">
          <p className="text-sm font-black text-muted-foreground uppercase tracking-widest">
            Дар ҳоли ҷустуҷӯ
          </p>
          <p className="text-xs font-bold text-muted-foreground/60">
            Ҷамъоварии навигариҳои навтарин...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shadow-inner relative overflow-hidden group">
            <Building2 size={28} className="relative z-10 group-hover:scale-110 transition-transform" />
            <div className="absolute inset-0 bg-linear-to-tr from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-foreground tracking-tighter">
              Феҳристи ташкилотҳо
            </h2>
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {orgList.length} Ташкилот ёфт шуд
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="relative group">
            <Search 
              size={18} 
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" 
            />
            <Input
              placeholder="Ҷустуҷӯи ташкилот..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-12 h-14 w-full sm:w-[300px] rounded-2xl bg-secondary/30 border-border/50 focus:bg-white focus:ring-primary/20 transition-all font-medium text-base"
            />
          </div>

          {isOwner && (
            <Button
              onClick={() => setAddPostOpen(true)}
              className="bg-primary text-primary-foreground hover:shadow-2xl hover:shadow-primary/30 transition-all rounded-2xl h-14 px-8 font-black text-xs uppercase tracking-widest group"
            >
              <Plus
                size={18}
                className="mr-2 group-hover:rotate-90 transition-transform duration-300"
              />
              Иловаи ташкилот
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 relative min-h-[400px]">
        <AnimatePresence mode="popLayout" initial={false}>
          {paginatedList.length > 0 ? (
            paginatedList.map((orgItem: Organization) => (
              <OrgItem key={orgItem.id} organization={orgItem} />
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="aj-card border-dashed border-2 border-border/50 bg-secondary/10 flex flex-col items-center justify-center py-32 text-center space-y-8"
            >
              <div className="w-28 h-28 rounded-full bg-background flex items-center justify-center shadow-2xl relative">
                <Search size={48} className="text-muted-foreground/20" />
                <motion.div
                  animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.3, 0.1] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="absolute inset-0 rounded-full bg-primary/20"
                />
              </div>
              <div className="space-y-3">
                <h3 className="text-2xl font-black text-foreground tracking-tight">
                  Ҳеҷ чиз ёфт нашуд
                </h3>
                <p className="text-base font-medium text-muted-foreground max-w-sm mx-auto leading-relaxed">
                  Лутфан калимаҳои ҷустуҷӯиро тағйир диҳед ё бори дигар кӯшиш кунед.
                </p>
                {searchQuery && (
                  <Button 
                    variant="link" 
                    onClick={() => setSearchQuery("")}
                    className="text-primary font-black uppercase tracking-widest text-xs"
                  >
                    Тоза кардани филтр
                  </Button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-10 border-t border-border/60">
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
            Намоиши <span className="text-foreground font-black">{(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, orgList.length)}</span> аз <span className="text-foreground font-black">{orgList.length}</span> ташкилот
          </p>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1)}
              className="w-12 h-12 rounded-xl border-2 hover:bg-primary hover:text-white hover:border-primary disabled:opacity-30 transition-all"
            >
              <ChevronLeft size={20} />
            </Button>
            
            <div className="flex items-center gap-2 px-4">
              {Array.from({ length: totalPages }).map((_, i) => {
                const page = i + 1;
                // Simple logic to show current, first, last and neighbors
                if (
                  page === 1 || 
                  page === totalPages || 
                  (page >= currentPage - 1 && page <= currentPage + 1)
                ) {
                  return (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "ghost"}
                      onClick={() => handlePageChange(page)}
                      className={cn(
                        "w-12 h-12 rounded-xl font-black text-sm transition-all",
                        currentPage === page ? "bg-primary shadow-lg shadow-primary/20 scale-110" : "hover:bg-primary/5 hover:text-primary"
                      )}
                    >
                      {page}
                    </Button>
                  );
                } else if (
                  page === currentPage - 2 || 
                  page === currentPage + 2
                ) {
                  return <span key={page} className="text-muted-foreground font-bold px-1">...</span>;
                }
                return null;
              })}
            </div>

            <Button
              variant="outline"
              size="icon"
              disabled={currentPage === totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
              className="w-12 h-12 rounded-xl border-2 hover:bg-primary hover:text-white hover:border-primary disabled:opacity-30 transition-all"
            >
              <ChevronRightIcon size={20} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
