import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/axios";

// ==========================================
// Types
// ==========================================
export interface UserProfile {
  id: number;
  userId: number;
  headline?: string;
  bio?: string;
  location?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  website?: string;
  phone?: string;
  openToWork?: boolean;
  createdAt?: string;
  updatedAt?: string;
  user?: {
    id: number;
    fullName: string;
    email: string;
    role: string;
  };
  profileLanguages?: ProfileLanguage[];
}

export interface UserExperience {
  id: number;
  userId: number;
  title: string;
  company: string;
  location?: string;
  startDate: string;
  endDate?: string;
  description?: string;
  isCurrent?: boolean;
}

export interface UserEducation {
  id: number;
  userId: number;
  institution: string;
  degree: string;
  field?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
}

export interface Skill {
  id: number;
  name: string;
}

export interface UserSkill {
  id: number;
  userId: number;
  skillId: number;
  skill?: Skill;
}

export interface Language {
  id: number;
  name: string;
  code?: string;
}

export interface ProfileLanguage {
  id: number;
  profileId: number;
  languageId: number;
  level: string;
  language?: Language;
}

// ==========================================
// 1. Basic Profile (UserProfile)
// ==========================================
export const useProfileQuery = (userId: string | number | undefined) => {
  return useQuery<UserProfile | null>({
    queryKey: ["userProfile", userId],
    queryFn: async () => {
      if (!userId) return null;
      const { data } = await api.get(`/Profile/by-user/${userId}`);
      return data as UserProfile;
    },
    enabled: !!userId,
  });
};

export const useAddProfileMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<UserProfile>) => {
      const { data } = await api.post(`/Profile`, payload);
      return data as UserProfile;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });
};

export const useUpdateProfileMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: Partial<UserProfile> }) => {
      const { data } = await api.put(`/Profile/${id}`, payload);
      return data as UserProfile;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });
};

// ==========================================
// 2. Experience (UserExperience)
// ==========================================
export const useExperienceQuery = (userId: string | number | undefined) => {
  return useQuery<UserExperience[]>({
    queryKey: ["userExperience", userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data } = await api.get(`/UserExperience/by-user/${userId}`);
      return (data as UserExperience[]) || [];
    },
    enabled: !!userId,
  });
};

export const useAddExperienceMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Omit<UserExperience, "id">) => {
      const { data } = await api.post("/UserExperience", payload);
      return data as UserExperience;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userExperience"] });
    },
  });
};

export const useUpdateExperienceMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: Partial<UserExperience> }) => {
      const { data } = await api.put(`/UserExperience/${id}`, payload);
      return data as UserExperience;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userExperience"] });
    },
  });
};

export const useDeleteExperienceMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/UserExperience/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userExperience"] });
    },
  });
};

// ==========================================
// 3. Education (UserEducation)
// ==========================================
export const useEducationQuery = (userId: string | number | undefined) => {
  return useQuery<UserEducation[]>({
    queryKey: ["userEducation", userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data } = await api.get(`/UserEducation/by-user/${userId}`);
      return (data as UserEducation[]) || [];
    },
    enabled: !!userId,
  });
};

export const useAddEducationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Omit<UserEducation, "id">) => {
      const { data } = await api.post("/UserEducation", payload);
      return data as UserEducation;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userEducation"] });
    },
  });
};

export const useUpdateEducationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: Partial<UserEducation> }) => {
      const { data } = await api.put(`/UserEducation/${id}`, payload);
      return data as UserEducation;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userEducation"] });
    },
  });
};

export const useDeleteEducationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/UserEducation/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userEducation"] });
    },
  });
};

// ==========================================
// 4. Skills (UserSkill)
// ==========================================
export const useSkillsQuery = (userId: string | number | undefined) => {
  return useQuery<UserSkill[]>({
    queryKey: ["userSkills", userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data } = await api.get(`/UserSkill/by-user/${userId}`);
      return (data as UserSkill[]) || [];
    },
    enabled: !!userId,
  });
};

export const useAddSkillMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { userId: number; skillId: number }) => {
      const { data } = await api.post("/UserSkill", payload);
      return data as UserSkill;
    },
    onSuccess: (newSkill, variables) => {
      queryClient.setQueryData(
        ["userSkills", variables.userId],
        (old: UserSkill[] | undefined) => {
          const list = old ?? [];
          if (list.some((s) => s.id === newSkill.id)) return list;
          return [...list, newSkill];
        },
      );
      queryClient.invalidateQueries({ queryKey: ["userSkills"] });
    },
  });
};

export const useDeleteSkillMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, skillId }: { userId: number; skillId: number }) => {
      await api.delete(`/UserSkill/user/${userId}/skill/${skillId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userSkills"] });
    },
  });
};

// ==========================================
// 5. Languages (Language / ProfileLanguage)
// ==========================================
export const useLanguagesQuery = () => {
  return useQuery<Language[]>({
    queryKey: ["languages"],
    queryFn: async () => {
      const { data } = await api.get("/Language");
      return (data as Language[]) || [];
    },
  });
};

export const useProfileLanguagesQuery = (profileId: number | undefined) => {
  return useQuery<ProfileLanguage[]>({
    queryKey: ["profileLanguages", profileId],
    queryFn: async () => {
      if (!profileId) return [];
      const { data } = await api.get(`/ProfileLanguage/by-profile/${profileId}`);
      return (data as ProfileLanguage[]) || [];
    },
    enabled: !!profileId,
  });
};

export const useAddProfileLanguageMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { profileId: number; languageId: number; level: string }) => {
      const { data } = await api.post("/ProfileLanguage", payload);
      return data as ProfileLanguage;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["profileLanguages", variables.profileId] });
    },
  });
};

export const useUpdateProfileLanguageMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: { level: string; profileId?: number } }) => {
      const { data } = await api.put(`/ProfileLanguage/${id}`, payload);
      return data as ProfileLanguage;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["profileLanguages", variables.payload.profileId] });
    },
  });
};

export const useDeleteProfileLanguageMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id }: { id: number; profileId: number }) => {
      await api.delete(`/ProfileLanguage/${id}`);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["profileLanguages", variables.profileId] });
    },
  });
};
