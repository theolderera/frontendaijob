import { create } from "zustand";

interface OrganizationUIState {
  isEditOrgOpen: boolean;
  setEditOrgOpen: (open: boolean) => void;

  isAddJobOpen: boolean;
  setAddJobOpen: (open: boolean) => void;

  isAddPostOpen: boolean;
  setAddPostOpen: (open: boolean) => void;
}

export const useOrganizationUIStore = create<OrganizationUIState>((set) => ({
  isEditOrgOpen: false,
  setEditOrgOpen: (open) => set({ isEditOrgOpen: open }),

  isAddJobOpen: false,
  setAddJobOpen: (open) => set({ isAddJobOpen: open }),

  isAddPostOpen: false,
  setAddPostOpen: (open) => set({ isAddPostOpen: open }),
}));
