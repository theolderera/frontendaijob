import { useMutation, UseMutationOptions, useQuery } from "@tanstack/react-query";
import api from "../lib/axios";

export interface AiCvAnalysisRequest {
  userId?: number | null;
  cvText?: string | null;
  cvFileUrl?: string | null;
  applyToProfile?: boolean;
  syncSkills?: boolean;
}

export interface AiDraftCoverLetterRequest {
  userId: number;
  jobId: number;
  tone?: string;
  extraContext?: string;
}

export interface AiDraftMessageRequest {
  userId: number;
  jobId?: number | null;
  recipientName?: string | null;
  purpose?: string | null;
  tone?: string | null;
  extraContext?: string | null;
}

export interface AiImproveJobRequest {
  jobId?: number | null;
  title?: string | null;
  description?: string | null;
  location?: string | null;
  experienceRequired?: number;
  applyToJob?: boolean;
}

export const useAiAskMutation = (options?: UseMutationOptions<{ answer: string }, any, string>) => {
  return useMutation({
    mutationFn: async (prompt: string) => {
      const { data } = await api.post("/Ai/ask", { question: prompt });
      return data as { answer: string };
    },
    ...options,
  });
};

export const useAiAnalyzeCvMutation = () => {
  return useMutation({
    mutationFn: async (payload: AiCvAnalysisRequest) => {
      const { data } = await api.post("/Ai/analyze-cv", payload);
      return data as { summary: string; skills: string[]; experience: string };
    },
  });
};

export const useAiSkillGapQuery = (userId: number | undefined, jobId: number | undefined) => {
  return useQuery({
    queryKey: ["ai", "skill-gap", userId, jobId],
    queryFn: async () => {
      if (!userId || !jobId) return null;
      const { data } = await api.get(`/Ai/skill-gap/${userId}/${jobId}`);
      return data as { missingSkills: string[]; recommendations: string };
    },
    enabled: !!userId && !!jobId,
  });
};

export const useAiImproveJobMutation = () => {
  return useMutation({
    mutationFn: async (payload: AiImproveJobRequest) => {
      const { data } = await api.post("/Ai/improve-job", payload);
      return data as { improvedDescription: string; suggestions: string[] };
    },
  });
};

export const useAiDraftCoverLetterMutation = () => {
  return useMutation({
    mutationFn: async (payload: AiDraftCoverLetterRequest) => {
      const { data } = await api.post("/Ai/draft-cover-letter", payload);
      return data as { coverLetter: string };
    },
  });
};

export const useAiDraftMessageMutation = () => {
  return useMutation({
    mutationFn: async (payload: AiDraftMessageRequest) => {
      const { data } = await api.post("/Ai/draft-message", payload);
      return data as { message: string };
    },
  });
};
