import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/axios";

export interface JobItem {
  id: number;
  title: string;
  description: string;
  location?: string | null;
  companyName?: string | null;
  organizationName?: string | null;
  employmentType?: string | null;
  experienceLevel?: string | null;
  organizationId?: number;
  salary?: string | null;
  createdAt?: string;
  matchScore?: number;
}

export interface PagedJobsResult {
  items: JobItem[];
  page: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
  totalCount: number;
}

// NestJS returns camelCase; organization name is in the eager-loaded relation
export const normalizeJob = (job: Record<string, unknown>): JobItem => {
  const org = job.organization as Record<string, unknown> | undefined;
  const orgName = (org?.name ?? job.organizationName ?? job.companyName) as string | null;
  return {
    id: job.id as number,
    title: (job.title as string) ?? "",
    description: (job.description as string) ?? "",
    location: job.location as string | null,
    companyName: orgName,
    organizationName: orgName,
    employmentType: job.employmentType as string | null,
    experienceLevel: job.experienceLevel as string | null,
    organizationId: (job.organizationId ?? org?.id) as number | undefined,
    salary: job.salary as string | null,
    createdAt: job.createdAt as string | undefined,
    matchScore: job.matchScore as number | undefined,
  };
};

export const useJobsQuery = () => {
  return useQuery({
    queryKey: ["jobs", "list"],
    queryFn: async () => {
      const { data } = await api.get("/Job");
      return Array.isArray(data) ? data.map(normalizeJob) : [];
    },
  });
};

export const usePagedJobsQuery = (
  page: number,
  pageSize: number,
  searchParams: { title?: string; location?: string } = {},
) => {
  return useQuery({
    queryKey: ["jobs", "paged", page, pageSize, searchParams],
    queryFn: async () => {
      const isSearch = searchParams.title || searchParams.location;
      if (isSearch) {
        const { data } = await api.get("/Job/search", { params: searchParams });
        const items = Array.isArray(data) ? data.map(normalizeJob) : [];
        const sliced = items.slice((page - 1) * pageSize, page * pageSize);
        return {
          items: sliced,
          page,
          totalPages: Math.ceil(items.length / pageSize) || 1,
          hasNext: page * pageSize < items.length,
          hasPrevious: page > 1,
          totalCount: items.length,
        } as PagedJobsResult;
      }

      const { data } = await api.get("/Job/paged", { params: { page, pageSize } });
      return {
        items: Array.isArray(data.items) ? data.items.map(normalizeJob) : [],
        page: data.page ?? page,
        totalPages: data.totalPages ?? 1,
        hasNext: data.hasNext ?? false,
        hasPrevious: data.hasPrevious ?? false,
        totalCount: data.totalCount ?? 0,
      } as PagedJobsResult;
    },
  });
};

export const useJobDetailQuery = (id: string | number | undefined) => {
  return useQuery({
    queryKey: ["job", id],
    queryFn: async () => {
      if (!id) return null;
      const { data } = await api.get(`/Job/${id}`);
      return normalizeJob(data);
    },
    enabled: !!id,
  });
};

export const useOrgJobsQuery = (orgId: string | number | undefined) => {
  return useQuery({
    queryKey: ["orgJobs", orgId],
    queryFn: async () => {
      if (!orgId) return [];
      const { data } = await api.get(`/Job/by-organization/${orgId}`);
      return Array.isArray(data) ? data.map(normalizeJob) : [];
    },
    enabled: !!orgId,
  });
};

export const useCreateJobMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<JobItem>) => {
      const { data } = await api.post("/Job", payload);
      return data;
    },
    onSuccess: (data: JobItem) => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      if (data?.organizationId) {
        queryClient.invalidateQueries({ queryKey: ["orgJobs", data.organizationId] });
      }
    },
  });
};

export const useUpdateJobMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: Partial<JobItem> }) => {
      const { data } = await api.put(`/Job/${id}`, payload);
      return data as JobItem;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["job", data?.id] });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
  });
};

export const useDeleteJobMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/Job/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["orgJobs"] });
    },
  });
};

export const useRecommendedJobsQuery = (userId: number | undefined) => {
  return useQuery({
    queryKey: ["jobs", "recommended", userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data } = await api.get(`/JobMatching/recommended-jobs/${userId}`);
      return Array.isArray(data) ? data.map(normalizeJob) : [];
    },
    enabled: !!userId,
  });
};

export const useJobMatchExplanationQuery = (userId?: number, jobId?: number) => {
  return useQuery({
    queryKey: ["job-match", userId, jobId],
    queryFn: async () => {
      if (!userId || !jobId) return null;
      const { data } = await api.get(`/JobMatching/match-explanation/${userId}/${jobId}`);
      return data as { score: number; explanation: string; matchingSkills: string[]; missingSkills: string[] };
    },
    enabled: !!userId && !!jobId,
  });
};
