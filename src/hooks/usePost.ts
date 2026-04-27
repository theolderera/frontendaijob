import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/axios";

export interface PostFeedItem {
  id: number;
  userId: number;
  content: string;
  imageUrl?: string | null;
  createdAt: string;
  likeCount: number;
  likedByMe: boolean;
  repostCount: number;
  commentCount?: number;
  organizationId?: number;
  authorName?: string;
  authorImageUrl?: string | null;
}

export interface PostComment {
  id: number;
  postId: number;
  userId: number;
  content: string;
  createdAt: string;
  authorName?: string;
  authorImageUrl?: string | null;
}

const normalizePost = (post: Record<string, unknown>): PostFeedItem => ({
  id: post.id as number,
  userId: post.userId as number,
  content: post.content as string,
  imageUrl: post.imageUrl as string | null,
  createdAt: post.createdAt as string,
  likeCount: (post.likeCount as number) ?? 0,
  likedByMe: (post.likedByMe as boolean) ?? false,
  repostCount: (post.repostCount as number) ?? 0,
  commentCount: (post.commentCount as number) ?? 0,
  organizationId: post.organizationId as number | undefined,
  authorName: (post.authorName as string) ?? undefined,
  authorImageUrl: (post.authorImageUrl as string) ?? null,
});

export const useFeedQuery = () => {
  return useQuery({
    queryKey: ["post", "feed"],
    queryFn: async () => {
      const { data } = await api.get("/Post/feed");
      return Array.isArray(data) ? data.map(normalizePost) : [];
    },
  });
};

export const usePostsQuery = () => {
  return useQuery({
    queryKey: ["posts"],
    queryFn: async () => {
      const { data } = await api.get("/Post");
      return Array.isArray(data) ? data.map(normalizePost) : [];
    },
  });
};

export const useUploadImageMutation = () => {
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await api.post("/Upload/photo", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data as { url: string };
    },
  });
};

export const useCreatePostMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { content: string; imageUrl?: string | null; organizationId?: number }) => {
      const { data } = await api.post("/Post", payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["post", "feed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
};

export const useLikePostMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (postId: number) => {
      const { data } = await api.post(`/Post/${postId}/like`);
      return data as { likeCount: number; likedByMe: boolean };
    },
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: ["post", "feed"] });
      await queryClient.cancelQueries({ queryKey: ["posts"] });

      const previousFeed = queryClient.getQueryData<PostFeedItem[]>(["post", "feed"]);
      const previousPosts = queryClient.getQueryData<PostFeedItem[]>(["posts"]);

      const toggle = (list: PostFeedItem[] | undefined) =>
        list?.map((p) =>
          p.id === postId
            ? { ...p, likedByMe: !p.likedByMe, likeCount: p.likeCount + (p.likedByMe ? -1 : 1) }
            : p,
        );

      if (previousFeed) queryClient.setQueryData(["post", "feed"], toggle(previousFeed));
      if (previousPosts) queryClient.setQueryData(["posts"], toggle(previousPosts));

      return { previousFeed, previousPosts };
    },
    onError: (_err, _postId, context) => {
      if (context?.previousFeed) queryClient.setQueryData(["post", "feed"], context.previousFeed);
      if (context?.previousPosts) queryClient.setQueryData(["posts"], context.previousPosts);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["post", "feed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
};

export const useCommentsQuery = (postId: number, enabled = true) => {
  return useQuery({
    queryKey: ["comments", postId],
    queryFn: async () => {
      const { data } = await api.get(`/Post/${postId}/comments`);
      return (Array.isArray(data) ? data : []) as PostComment[];
    },
    enabled: !!postId && enabled,
    staleTime: 10_000,
  });
};

export const useAddCommentMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ postId, content }: { postId: number; content: string }) => {
      const { data } = await api.post(`/Post/${postId}/comments`, { content });
      return data as PostComment;
    },
    onSuccess: (_data, { postId }) => {
      queryClient.invalidateQueries({ queryKey: ["comments", postId] });
      queryClient.invalidateQueries({ queryKey: ["post", "feed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
};

export const useUpdatePostMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, content, imageUrl }: { id: number; content: string; imageUrl?: string | null }) => {
      const { data } = await api.put(`/Post/${id}`, { content, imageUrl });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["post", "feed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
};

export const useDeletePostMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/Post/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["post", "feed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
};

export const useRepostMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (postId: number) => {
      const { data } = await api.post(`/Post/${postId}/repost`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["post", "feed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
};
