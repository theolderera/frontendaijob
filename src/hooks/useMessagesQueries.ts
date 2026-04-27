import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/axios";

export interface Conversation {
  id: number;
  user1Id: number;
  user2Id: number;
  createdAt: string;
  unreadCount: number;
  lastMessagePreview: string | null;
  lastMessageAt: string | null;
  user1?: { id: number; fullName: string } | null;
  user2?: { id: number; fullName: string } | null;
}

export interface Message {
  id: number;
  conversationId: number;
  senderId: number;
  content: string;
  createdAt: string;
  isRead: boolean;
}

export interface UserDirectory {
  id: number;
  fullName: string | null;
  userName: string | null;
  email: string | null;
  role: string | null;
}

export const useConversationsQuery = () =>
  useQuery<Conversation[]>({
    queryKey: ["conversations"],
    queryFn: async () => {
      const { data } = await api.get("/Conversation");
      return Array.isArray(data) ? data : [];
    },
    refetchInterval: 8_000,
    staleTime: 0,
  });

export const useCreateConversationMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (otherUserId: number) => {
      const { data } = await api.post("/Conversation", { otherUserId });
      return data as Conversation;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
};

export const useDeleteConversationMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/Conversation/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
};

export const useMessagesQuery = (conversationId: number | null) =>
  useQuery<Message[]>({
    queryKey: ["messages", conversationId],
    queryFn: async () => {
      if (!conversationId) return [];
      const { data } = await api.get(`/Message/by-conversation/${conversationId}`);
      return Array.isArray(data) ? data : [];
    },
    enabled: !!conversationId,
    refetchInterval: 4_000,
    staleTime: 0,
  });

export const useSendMessageMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ conversationId, content }: { conversationId: number; content: string }) => {
      const { data } = await api.post("/Message", { conversationId, content });
      return data as Message;
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ["messages", variables.conversationId] });
      qc.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
};

export const useDeleteMessageMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ messageId, conversationId }: { messageId: number; conversationId: number }) => {
      await api.delete(`/Message/${messageId}`);
      return conversationId;
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ["messages", variables.conversationId] });
    },
  });
};

export const useUserDirectoryQuery = () =>
  useQuery<UserDirectory[]>({
    queryKey: ["userDirectory"],
    queryFn: async () => {
      const { data } = await api.get("/User/directory");
      return Array.isArray(data) ? data : [];
    },
    staleTime: 60_000,
  });
