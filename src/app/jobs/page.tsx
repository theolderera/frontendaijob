"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api from "@/src/lib/axios";
import { useAuthStore } from "@/src/store/useAuthStore";
import { parseApiError } from "@/src/lib/api-helpers";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/src/lib/utils";
import {
  usePagedJobsQuery,
  useRecommendedJobsQuery,
  normalizeJob,
  JobItem,
} from "@/src/hooks/useJob";
import {
  Briefcase,
  MapPin,
  Search,
  ChevronRight,
  Star,
  Building2,
  Clock,
  DollarSign,
  PlusCircle,
  History,
  CheckCircle2,
  Trash2,
  Bookmark,
  ChevronLeft,
  Zap,
} from "lucide-react";
import { useTranslations } from "next-intl";

type JobsTab = "search" | "recommended" | "myApplications";

// Types and normalizers moved to hooks/useJob.ts or kept minimal
interface JobApplicationItem {
  id: number;
  jobId: number;
  userId: number;
  status?: string | null;
}

interface MyApplicationView extends JobApplicationItem {
  jobTitle: string;
}

const normalizeApplication = (item: any): JobApplicationItem => ({
  id: Number(item?.id ?? 0),
  jobId: Number(item?.jobId ?? 0),
  userId: Number(item?.userId ?? 0),
  status: item?.status ?? "Pending",
});

export default function JobsPage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const userId = user?.id;
  const t = useTranslations("Jobs");

  const [activeTab, setActiveTab] = useState<JobsTab>("search");
  const [searchInput, setSearchInput] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [activeDeleteAppId, setActiveDeleteAppId] = useState<number | null>(
    null,
  );
  const pageSize = 10;
  const c = useTranslations("Common");

  const jobsQuery = usePagedJobsQuery(page, pageSize, {
    title: searchKeyword.trim(),
  });
  const recommendedJobsQuery = useRecommendedJobsQuery(
    userId ? Number(userId) : undefined,
  );

  const myApplicationsQuery = useQuery({
    queryKey: ["jobs", "myApplications", userId],
    queryFn: async () => {
      if (!userId) return [] as MyApplicationView[];
      const { data } = await api.get(`/JobApplication/by-user/${userId}`);
      const applications = Array.isArray(data)
        ? data.map(normalizeApplication).filter((a) => a.id > 0)
        : [];
      const jobIds = Array.from(new Set(applications.map((a) => a.jobId))).filter((id) => id > 0);
      const jobResponses = await Promise.all(
        jobIds.map((id) => api.get(`/Job/${id}`).catch(() => null)),
      );
      const jobsMap = new Map<number, JobItem>();
      jobResponses.forEach((res) => {
        if (!res) return;
        const item = normalizeJob(res.data);
        if (item.id > 0) jobsMap.set(item.id, item);
      });
      return applications.map((app) => ({
        ...app,
        jobTitle: jobsMap.get(app.jobId)?.title || `${c("vacancy")} #${app.jobId}`,
      }));
    },
    enabled: !!userId,
  });

  const applyMutation = useMutation({
    mutationFn: async (jobId: number) => {
      if (!userId) throw new Error(t("login_first"));
      const payload = { jobId, userId: Number(userId) };
      const { data } = await api.post("/JobApplication", payload);
      return data;
    },
    onSuccess: () => {
      toast.success(t("application_sent"));
      queryClient.invalidateQueries({ queryKey: ["jobs", "myApplications"] });
    },
    onError: (err) => {
      toast.error(parseApiError(err, t("application_error")));
    },
  });

  const deleteApplicationMutation = useMutation({
    mutationFn: async (applicationId: number) => {
      await api.delete(`/JobApplication/${applicationId}`);
    },
    onMutate: (applicationId) => {
      setActiveDeleteAppId(applicationId);
    },
    onSuccess: () => {
      toast.success(t("application_cancelled"));
      queryClient.invalidateQueries({ queryKey: ["jobs", "myApplications"] });
    },
    onSettled: () => {
      setActiveDeleteAppId(null);
    },
  });

  const appliedJobIds = useMemo(
    () => new Set((myApplicationsQuery.data || []).map((a) => a.jobId)),
    [myApplicationsQuery.data],
  );

  const visibleJobs = useMemo(() => {
    if (activeTab === "recommended") return recommendedJobsQuery.data || [];
    return jobsQuery.data?.items || [];
  }, [activeTab, recommendedJobsQuery.data, jobsQuery.data]);

  return (
    <div className="max-w-[1600px] mx-auto px-4 py-6 md:py-8">
      {/* Search Header */}
      <div className="mb-10 text-center space-y-4">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-black text-foreground tracking-tight"
        >
          {t("find_job_you")}{" "}
          <span className="text-primary italic underline decoration-primary/20">
            {t("love")}
          </span>
        </motion.h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto font-medium">
          {t("thousands_opportunities")}
        </p>

        <div className="max-w-3xl mx-auto mt-8 relative">
          <div className="flex bg-white shadow-2xl shadow-primary/10 rounded-3xl p-2 border border-border/50 backdrop-blur-xl">
            <div className="flex-1 relative flex items-center px-4">
              <Search className="text-primary mr-3" size={20} />
              <Input
                className="border-none focus-visible:ring-0 text-lg font-medium placeholder:text-muted-foreground/50 h-14"
                placeholder={t("search_placeholder")}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && setSearchKeyword(searchInput.trim())
                }
              />
            </div>
            <Button
              size="lg"
              onClick={() => setSearchKeyword(searchInput.trim())}
              className="rounded-2xl h-14 px-8 font-black text-lg bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]"
            >
              {t("search_btn")}
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Sidebar: Navigation & Filters */}
        <div className="lg:col-span-3 space-y-6">
          <div className="aj-card overflow-hidden">
            <div className="p-6 border-b border-border/60 flex items-center gap-2">
              <Briefcase size={20} className="text-primary" />
              <h3 className="font-black text-foreground">{t("job_manage")}</h3>
            </div>
            <div className="p-3">
              {[
                { id: "search", label: t("job_search"), icon: Search },
                { id: "recommended", label: t("for_you"), icon: Star },
                { id: "myApplications", label: t("my_applications"), icon: History },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as JobsTab)}
                  className={cn(
                    "w-full flex items-center justify-between p-4 rounded-2xl transition-all group",
                    activeTab === tab.id
                      ? "bg-primary text-white shadow-lg shadow-primary/20 font-bold"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground font-semibold",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <tab.icon size={18} />
                    <span>{tab.label}</span>
                  </div>
                  {activeTab !== tab.id && (
                    <ChevronRight
                      size={14}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="aj-card p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-foreground">{t("filters")}</h3>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs font-bold text-primary"
              >
                {t("clear")}
              </Button>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-black text-muted-foreground uppercase tracking-widest">
                  {t("job_type")}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    c("full_time"),
                    c("hybrid"),
                    c("remote"),
                    c("freelance"),
                  ].map((f) => (
                    <button
                      key={f}
                      className="px-3 py-1.5 rounded-lg border border-border text-xs font-bold hover:border-primary hover:text-primary transition-colors"
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-black text-muted-foreground uppercase tracking-widest">
                  {t("experience")}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    c("junior"),
                    c("middle"),
                    c("senior"),
                    c("expert"),
                  ].map((f) => (
                    <button
                      key={f}
                      className="px-3 py-1.5 rounded-lg border border-border text-xs font-bold hover:border-primary hover:text-primary transition-colors"
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="pt-4 mt-6 border-t border-border/60">
              <Link href="/organization/mine">
                <Button
                  className="w-full rounded-2xl h-12 font-black border-primary/20 text-primary hover:bg-primary/5 transition-all"
                  variant="outline"
                >
                  <PlusCircle size={18} className="mr-2" /> {t("post_job")}
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-2xl font-black text-foreground">
              {activeTab === "myApplications"
                ? t("my_applications")
                : activeTab === "recommended"
                  ? t("recommendations_for_you")
                  : t("search_results")}
            </h2>
            {activeTab === "search" && jobsQuery.data && (
              <span className="text-sm font-bold text-muted-foreground">
                {jobsQuery.data.totalCount} {t("jobs_found")}
              </span>
            )}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "myApplications" ? (
              <motion.div
                key="apps"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                {!userId ? (
                  <div className="aj-card p-20 text-center">
                    <p className="text-muted-foreground">
                      {t("login_to_view_applications")}
                    </p>
                  </div>
                ) : myApplicationsQuery.isLoading ? (
                  <div className="space-y-4">
                    {[1, 2].map((i) => (
                      <div
                        key={i}
                        className="aj-card h-24 animate-pulse bg-muted"
                      />
                    ))}
                  </div>
                ) : (myApplicationsQuery.data || []).length === 0 ? (
                  <div className="aj-card p-20 text-center">
                    <CheckCircle2
                      size={40}
                      className="text-muted-foreground/20 mx-auto mb-4"
                    />
                    <p className="text-muted-foreground font-medium">
                      {t("no_applications")}
                    </p>
                  </div>
                ) : (
                  myApplicationsQuery.data?.map((app) => (
                    <motion.div
                      key={app.id}
                      layout
                      className="aj-card p-6 flex items-center justify-between group hover:border-primary/20 transition-all shadow-sm"
                    >
                      <div className="flex items-center gap-5">
                        <div className="w-14 h-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary border border-primary/10">
                          <Briefcase size={24} />
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-black text-foreground text-lg group-hover:text-primary transition-colors">
                            {app.jobTitle}
                          </h4>
                          <div className="flex items-center gap-3 text-xs font-bold text-muted-foreground">
                            <span className="flex items-center gap-1 uppercase tracking-wider bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-lg border border-emerald-100">
                              {app.status || t("under_review")}
                            </span>
                            <span>ID: #{app.jobId}</span>
                          </div>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="rounded-xl hover:bg-red-50 hover:text-red-500 font-bold"
                        disabled={
                          deleteApplicationMutation.isPending &&
                          activeDeleteAppId === app.id
                        }
                        onClick={() => deleteApplicationMutation.mutate(app.id)}
                      >
                        <Trash2 size={16} className="mr-2" /> {t("delete")}
                      </Button>
                    </motion.div>
                  ))
                )}
              </motion.div>
            ) : (
              <motion.div
                key="jobs"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                {(jobsQuery.isLoading && activeTab === "search") ||
                (recommendedJobsQuery.isLoading &&
                  activeTab === "recommended") ? (
                  <div className="space-y-6">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="aj-card h-56 animate-pulse bg-muted/30"
                      />
                    ))}
                  </div>
                ) : (
                  <>
                    {visibleJobs.length === 0 ? (
                      <div className="aj-card p-24 text-center">
                        <Search
                          size={48}
                          className="text-muted-foreground/20 mx-auto mb-6"
                        />
                        <h3 className="text-xl font-black text-foreground">
                          {t("no_jobs_found")}
                        </h3>
                        <p className="text-muted-foreground mt-2 max-w-xs mx-auto">
                          {t("use_other_keywords")}
                        </p>
                      </div>
                    ) : (
                      visibleJobs.map((job, idx) => {
                        const alreadyApplied = appliedJobIds.has(job.id);
                        return (
                          <motion.div
                            key={job.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className="aj-card overflow-hidden hover:shadow-2xl hover:shadow-primary/5 hover:border-primary/20 transition-all group mb-6"
                          >
                            <div className="p-8">
                              <div className="flex justify-between items-start mb-6">
                                <div className="flex gap-5">
                                  <div className="w-16 h-16 rounded-3xl bg-secondary/50 border border-border flex items-center justify-center font-black text-primary text-xl group-hover:scale-105 transition-transform duration-300">
                                    {
                                      (job.organizationName ||
                                        job.companyName ||
                                        "A")[0]
                                    }
                                  </div>
                                  <div className="space-y-1">
                                    <Link href={`/jobs/${job.id}`}>
                                      <h3 className="text-xl font-black text-foreground group-hover:text-primary transition-colors leading-tight">
                                        {job.title}
                                      </h3>
                                    </Link>
                                    <div className="flex items-center gap-2 text-primary font-bold">
                                      <span className="hover:underline cursor-pointer">
                                        {job.organizationName ||
                                          job.companyName ||
                                          t("company")}
                                      </span>
                                      <CheckCircle2 size={14} />
                                    </div>
                                  </div>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="rounded-xl text-muted-foreground hover:bg-primary/5 hover:text-primary transition-all"
                                >
                                  <Bookmark size={20} />
                                </Button>
                              </div>

                              <p className="text-muted-foreground line-clamp-2 text-sm lg:text-base leading-relaxed mb-6 font-medium">
                                {job.description || t("no_description")}
                              </p>

                              <div className="flex flex-wrap gap-4 mb-8">
                                <div className="flex items-center gap-1.5 text-xs font-black text-foreground/70 bg-secondary/50 px-3 py-1.5 rounded-xl border border-border/50">
                                  <MapPin size={14} className="text-primary" />
                                  {job.location || "ТҶ"}
                                </div>
                                {job.employmentType && (
                                  <div className="flex items-center gap-1.5 text-xs font-black text-foreground/70 bg-secondary/50 px-3 py-1.5 rounded-xl border border-border/50">
                                    <Clock size={14} className="text-primary" />
                                    {job.employmentType}
                                  </div>
                                )}
                                {job.experienceLevel && (
                                  <div className="flex items-center gap-1.5 text-xs font-black text-foreground/70 bg-secondary/50 px-3 py-1.5 rounded-xl border border-border/50">
                                    <Zap size={14} className="text-primary" />
                                    {job.experienceLevel}
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center justify-between pt-6 border-t border-border/60">
                                <div className="flex items-center gap-2">
                                  <div className="flex -space-x-2">
                                    {[1, 2, 3].map((i) => (
                                      <div
                                        key={i}
                                        className="w-8 h-8 rounded-full border-2 border-background bg-muted overflow-hidden"
                                      >
                                        <img
                                          src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${job.id * i}`}
                                          alt="avatar"
                                        />
                                      </div>
                                    ))}
                                  </div>
                                  <span className="text-xs font-bold text-muted-foreground">
                                    15 {t("applications_sent")}
                                  </span>
                                </div>
                                <div className="flex items-center gap-3">
                                  <Link href={`/jobs/${job.id}`}>
                                    <Button
                                      variant="ghost"
                                      className="rounded-xl font-black text-primary hover:bg-primary/5"
                                    >
                                      {t("details")}
                                    </Button>
                                  </Link>
                                  <Button
                                    disabled={
                                      alreadyApplied || applyMutation.isPending
                                    }
                                    onClick={() => applyMutation.mutate(job.id)}
                                    className={cn(
                                      "rounded-xl h-11 px-6 font-black transition-all",
                                      alreadyApplied
                                        ? "bg-secondary text-muted-foreground cursor-not-allowed"
                                        : "bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 text-white",
                                    )}
                                  >
                                    {alreadyApplied
                                      ? t("applied")
                                      : t("apply")}
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })
                    )}

                    {activeTab === "search" &&
                      jobsQuery.data &&
                      jobsQuery.data.totalPages > 1 && (
                        <div className="flex items-center justify-between pt-10">
                          <Button
                            variant="outline"
                            className="rounded-xl h-12 px-6 font-black border-primary/20 text-primary hover:bg-primary/5"
                            onClick={() => {
                              setPage((p) => Math.max(1, p - 1));
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            disabled={
                              !jobsQuery.data?.hasPrevious ||
                              jobsQuery.isLoading
                            }
                          >
                            <ChevronLeft size={18} className="mr-2" /> {t("prev")}
                          </Button>
                          <div className="flex items-center gap-2">
                            {Array.from({
                              length: jobsQuery.data.totalPages,
                            }).map((_, i) => (
                              <button
                                key={i}
                                onClick={() => {
                                  setPage(i + 1);
                                  window.scrollTo({
                                    top: 0,
                                    behavior: "smooth",
                                  });
                                }}
                                className={cn(
                                  "w-10 h-10 rounded-xl font-black transition-all",
                                  jobsQuery.data?.page === i + 1
                                    ? "bg-primary text-white"
                                    : "hover:bg-muted text-muted-foreground",
                                )}
                              >
                                {i + 1}
                              </button>
                            ))}
                          </div>
                          <button
                            className="inline-flex items-center justify-center rounded-xl h-12 px-6 font-black border border-primary/20 text-primary hover:bg-primary/5 disabled:opacity-50"
                            onClick={() => {
                              setPage((p) => p + 1);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            disabled={
                              !jobsQuery.data?.hasNext || jobsQuery.isLoading
                            }
                          >
                            {t("next")} <ChevronRight size={18} className="ml-2" />
                          </button>
                        </div>
                      )}
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Sidebar: Quick Stats Cohesion */}
        <div className="lg:col-span-3 space-y-6">
          <div className="aj-card p-6 bg-linear-to-br from-primary to-accent text-white border-none shadow-xl shadow-primary/20">
            <h3 className="text-xl font-black mb-4 leading-tight">
              {t("ai_advisor")}
            </h3>
            <p className="text-white/80 text-sm font-medium mb-6">
              {t("profile_percent")}
            </p>
            <Button className="w-full bg-white text-primary hover:bg-white/90 font-black rounded-xl border-none shadow-lg">
              {t("fill_profile")}
            </Button>
          </div>

          <div className="aj-card p-6">
            <h3 className="font-black text-foreground mb-4">
              {t("recently_viewed")}
            </h3>
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="flex gap-3 group cursor-pointer">
                  <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center font-black text-primary text-xs shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                    {i === 1 ? "B" : "T"}
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-foreground group-hover:text-primary transition-colors line-clamp-1">
                      {i === 1 ? "Backend Developer" : "UI/UX Designer"}
                    </h4>
                    <p className="text-[10px] font-bold text-muted-foreground">
                      {i === 1 ? "Tcell" : "MegaFon"} • Dushanbe
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="text-center p-4">
            <div className="flex items-center justify-center gap-4 text-muted-foreground/40 mb-2">
              <Building2 size={16} />
              <DollarSign size={16} />
              <Clock size={16} />
            </div>
            <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest">
              Premium Career Portal © 2024
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
