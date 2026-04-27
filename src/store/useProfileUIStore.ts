import { create } from "zustand";

interface ProfileUIState {
  // Modals for editing
  isEditBasicOpen: boolean;
  
  isEditExperienceOpen: boolean;
  editingExperienceId: number | null; // null means adding new
  
  isEditEducationOpen: boolean;
  editingEducationId: number | null; 
  
  isAddSkillOpen: boolean;
  isAddLanguageOpen: boolean;

  setEditBasicOpen: (isOpen: boolean) => void;
  setEditExperienceOpen: (isOpen: boolean, id?: number | null) => void;
  setEditEducationOpen: (isOpen: boolean, id?: number | null) => void;
  setAddSkillOpen: (isOpen: boolean) => void;
  setAddLanguageOpen: (isOpen: boolean) => void;
}

export const useProfileUIStore = create<ProfileUIState>((set) => ({
  isEditBasicOpen: false,
  isEditExperienceOpen: false,
  editingExperienceId: null,
  isEditEducationOpen: false,
  editingEducationId: null,
  isAddSkillOpen: false,
  isAddLanguageOpen: false,

  setEditBasicOpen: (isOpen) => set({ isEditBasicOpen: isOpen }),
  setEditExperienceOpen: (isOpen, id = null) =>
    set({ isEditExperienceOpen: isOpen, editingExperienceId: id }),
  setEditEducationOpen: (isOpen, id = null) =>
    set({ isEditEducationOpen: isOpen, editingEducationId: id }),
  setAddSkillOpen: (isOpen) => set({ isAddSkillOpen: isOpen }),
  setAddLanguageOpen: (isOpen) => set({ isAddLanguageOpen: isOpen }),
}));
