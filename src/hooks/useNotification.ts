import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/axios";
import { useAuthStore } from "../store/useAuthStore";

export interface NotificationItem {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  link?: string;
}

interface PagedNotificationsResult {
  items: NotificationItem[];
  page: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
  totalCount: number;
}

export const useNotificationsQuery = (userId?: number, enabled = true) => {
  return useQuery({
    queryKey: ["notifications", "mine", userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data } = await api.get(`/Notification/by-user/${userId}`);
      const list: NotificationItem[] = Array.isArray(data) ? data : [];
      return [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    },
    enabled: enabled && !!userId,
    refetchInterval: 30_000,
  });
};

export const usePagedNotificationsQuery = (userId?: number, page = 1, pageSize = 20) => {
  return useQuery({
    queryKey: ["notifications", "paged", userId, page],
    queryFn: async () => {
      if (!userId) return { items: [], page: 1, totalPages: 1, hasNext: false, hasPrevious: false, totalCount: 0 };
      const { data } = await api.get("/Notification/paged", {
        params: { userId, PageNumber: page, PageSize: pageSize },
      });
      return data as PagedNotificationsResult;
    },
    enabled: !!userId,
  });
};

export const useMarkReadMutation = () => {
  const queryClient = useQueryClient();
  const userId = useAuthStore.getState().user?.id;
  return useMutation({
    mutationFn: async (id: number) => {
      await api.patch(`/Notification/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications", "mine", userId] });
      queryClient.invalidateQueries({ queryKey: ["notifications", "paged"] });
    },
  });
};

export const useReadAllMutation = () => {
  const queryClient = useQueryClient();
  const userId = useAuthStore.getState().user?.id;
  return useMutation({
    mutationFn: async (uid: number) => {
      await api.post("/Notification/read-all", { userId: uid });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications", "mine", userId] });
      queryClient.invalidateQueries({ queryKey: ["notifications", "paged"] });
    },
  });
};

export const useDeleteNotificationMutation = () => {
  const queryClient = useQueryClient();
  const userId = useAuthStore.getState().user?.id;
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/Notification/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications", "mine", userId] });
      queryClient.invalidateQueries({ queryKey: ["notifications", "paged"] });
    },
  });
};
