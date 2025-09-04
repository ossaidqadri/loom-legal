import { atom } from 'nanostores';

export type SettingsSection = 'general' | 'notifications' | 'personalization' | 'connected-apps' | 'data-controls' | 'security' | 'account';

export interface SettingsState {
  theme: 'system' | 'light' | 'dark';
  accentColor: 'blue' | 'green' | 'red' | 'purple' | 'orange';
  language: string;
  spokenLanguage: string;
  voice: 'arbor' | 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer';
  followUpSuggestions: boolean;
  customInstructions: boolean;
  referenceSavedMemories: boolean;
  referenceChatHistory: boolean;
  profilePicture: string;
  name: string;
  email: string;
  phoneNumber: string;
  bio: string;
  multiFactorAuth: boolean;
}

export interface DialogState {
  isOpen: boolean;
  activeSection: SettingsSection;
}

export const $settingsDialogState = atom<DialogState>({
  isOpen: false,
  activeSection: 'general',
});

export const $settingsState = atom<SettingsState>({
  theme: 'system',
  accentColor: 'blue',
  language: 'auto-detect',
  spokenLanguage: 'auto-detect',
  voice: 'arbor',
  followUpSuggestions: true,
  customInstructions: true,
  referenceSavedMemories: true,
  referenceChatHistory: true,
  profilePicture: '',
  name: 'John Doe',
  email: 'john.doe@example.com',
  phoneNumber: '',
  bio: '',
  multiFactorAuth: false,
});

// Actions
export const openSettingsDialog = (section: SettingsSection = 'general') => {
  $settingsDialogState.set({ isOpen: true, activeSection: section });
};

export const closeSettingsDialog = () => {
  $settingsDialogState.set({ ...$settingsDialogState.get(), isOpen: false });
};

export const setActiveSection = (section: SettingsSection) => {
  $settingsDialogState.set({ ...$settingsDialogState.get(), activeSection: section });
};

export const updateSettings = (updates: Partial<SettingsState>) => {
  $settingsState.set({ ...$settingsState.get(), ...updates });
};