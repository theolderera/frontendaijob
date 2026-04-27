import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/axios";

// ==========================================
// Types
// ==========================================
export interface Organization {
  id: number;
  name: string;
  description?: string;
  industry?: string;
  type?: string;
  website?: string;
  location?: string;
  logoUrl?: string;
  bannerUrl?: string;
  ownerId: number;
  employeeCount?: string;
  foundedDate?: string;
  createdAt?: string;
}

export interface OrgMember {
  id: number;
  organizationId: number;
  userId: number;
  role?: string;
  joinedAt?: string;
  user?: { id: number; firstName: string; lastName: string; email: string };
}

export interface JobPayload {
  title: string;
  description?: string;
  location?: string;
  type?: string;
  salary?: string;
  experienceRequired?: number;
  organizationId: number;
}

// ==========================================
// 1. Organization
// ==========================================
export const useOrganizationQuery = (id: string) => {
  return useQuery<Organization | null>({
    queryKey: ["organization", id],
    queryFn: async () => {
      if (!id) return null;
      const endpoint = id === "mine" ? `/Organization/mine` : `/Organization/${id}`;
      const { data } = await api.get(endpoint);
      return (data as Organization) || null;
    },
    enabled: !!id,
  });
};

export const useAllOrganizationsQuery = () => {
  return useQuery<Organization[]>({
    queryKey: ["organizations"],
    queryFn: async () => {
      const { data } = await api.get(`/Organization`);
      return (data as Organization[]) || [];
    },
  });
};

export const useAddOrganizationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Omit<Organization, "id" | "ownerId" | "createdAt">) => {
      const { data } = await api.post(`/Organization`, payload);
      return data as Organization;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization", "mine"] });
      queryClient.invalidateQueries({ queryKey: ["organizations"] });
    },
  });
};

export const useUpdateOrganizationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string | number; payload: Partial<Organization> }) => {
      const { data } = await api.put(`/Organization/${id}`, payload);
      return data as Organization;
    },
    onSuccess: (_, variables) => {
      const idStr = String(variables.id);
      queryClient.invalidateQueries({ queryKey: ["organization", idStr] });
      queryClient.invalidateQueries({ queryKey: ["organization", "mine"] });
    },
  });
};

// ==========================================
// 2. Jobs
// ==========================================
export const useOrgJobsQuery = (orgId: string | number | undefined) => {
  return useQuery({
    queryKey: ["orgJobs", orgId],
    queryFn: async () => {
      if (!orgId) return [];
      const { data } = await api.get(`/Job/by-organization/${orgId}`);
      return data || [];
    },
    enabled: !!orgId,
  });
};

export const useAddJobMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: JobPayload) => {
      const { data } = await api.post(`/Job`, payload);
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["orgJobs", variables.organizationId] });
    },
  });
};

// ==========================================
// 3. Members
// ==========================================
export const useOrgMembersQuery = (orgId: string | number | undefined) => {
  return useQuery<OrgMember[]>({
    queryKey: ["orgMembers", orgId],
    queryFn: async () => {
      if (!orgId) return [];
      const { data } = await api.get(`/OrganizationMember/by-organization/${orgId}`);
      return (data as OrgMember[]) || [];
    },
    enabled: !!orgId,
  });
};
