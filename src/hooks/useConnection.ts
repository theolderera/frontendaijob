import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/axios";

export interface ConnectionModel {
  id: number;
  requesterId: number;
  addresseeId: number;
  status: "Pending" | "Accepted" | "Rejected";
  createdAt: string;
  otherUser?: {
    id: number;
    fullName: string;
    imageUrl?: string | null;
    headline?: string | null;
  };
}

// NestJS returns camelCase — direct mapping
const normalizeConnection = (c: Record<string, unknown>): ConnectionModel => ({
  id: c.id as number,
  requesterId: c.requesterId as number,
  addresseeId: c.addresseeId as number,
  status: (c.status as ConnectionModel["status"]) ?? "Pending",
  createdAt: c.createdAt as string,
  otherUser: c.otherUser as ConnectionModel["otherUser"],
});

export const useConnectionsQuery = () => {
  return useQuery<ConnectionModel[]>({
    queryKey: ["connections", "my"],
    queryFn: async () => {
      const { data } = await api.get("/Connection/my");
      return Array.isArray(data) ? data.map(normalizeConnection) : [];
    },
  });
};

export const usePendingConnectionsQuery = () => {
  return useQuery<ConnectionModel[]>({
    queryKey: ["connections", "pending"],
    queryFn: async () => {
      const { data } = await api.get("/Connection/pending");
      return Array.isArray(data) ? data.map(normalizeConnection) : [];
    },
  });
};

export const useConnectionWithUserQuery = (otherUserId: number | undefined) => {
  return useQuery<ConnectionModel | null>({
    queryKey: ["connections", "with", otherUserId],
    queryFn: async () => {
      if (!otherUserId) return null;
      try {
        const { data } = await api.get("/Connection/all");
        const list: ConnectionModel[] = Array.isArray(data) ? data.map(normalizeConnection) : [];
        return list.find((c) => c.requesterId === otherUserId || c.addresseeId === otherUserId) ?? null;
      } catch {
        return null;
      }
    },
    enabled: !!otherUserId,
    staleTime: 10_000,
  });
};

export const useConnectionRecommendationsQuery = () => {
  return useQuery({
    queryKey: ["connections", "recommendations"],
    queryFn: async () => {
      try {
        const { data } = await api.get("/User/directory");
        return Array.isArray(data) ? data : [];
      } catch {
        return [];
      }
    },
  });
};

export const useSendConnectionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (addresseeId: number) => {
      const { data } = await api.post(`/Connection/send/${addresseeId}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["connections"] });
    },
  });
};

export const useRespondConnectionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ connectionId, accept }: { connectionId: number; accept: boolean }) => {
      const { data } = await api.put(`/Connection/${connectionId}/respond`, { accept });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["connections"] });
    },
  });
};

export const useRemoveConnectionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (connectionId: number) => {
      await api.delete(`/Connection/${connectionId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["connections"] });
    },
  });
};
