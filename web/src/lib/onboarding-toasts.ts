import { toast } from "sonner";

export const onboardingToasts = {
  templates: {
    start: () => {
      const showBrowse = () => {
        toast.info("Browse templates or start blank", {
          description: "Choose a template below or create a blank document",
          duration: 6000,
          action: {
            label: "Next",
            onClick: showPreview,
          },
        });
      };

      const showPreview = () => {
        toast.info("Preview before using", {
          description: "Click any template to see a full preview",
          duration: 6000,
        });
      };

      toast.info("Welcome to Loom Legal", {
        description: "Let us create your first document",
        duration: 6000,
        action: {
          label: "Next",
          onClick: showBrowse,
        },
      });
    },
  },

  editor: {
    start: (onComplete: () => void) => {
      const showFormatting = () => {
        toast.info("Format your text", {
          description: "Use the toolbar above for formatting options",
          duration: 6000,
          action: {
            label: "Next",
            onClick: showAutosave,
          },
        });
      };

      const showAutosave = () => {
        toast.info("Auto-save enabled", {
          description: "Your work is saved automatically",
          duration: 6000,
          action: {
            label: "Next",
            onClick: showContinue,
          },
        });
      };

      const showContinue = () => {
        toast.info("Ready to explore more?", {
          description: "Let us look at navigation and file management",
          duration: 10000,
          action: {
            label: "Continue",
            onClick: onComplete,
          },
        });
      };

      toast.success("You are in the editor", {
        description: "Start typing to create your document",
        duration: 6000,
        action: {
          label: "Next",
          onClick: showFormatting,
        },
      });
    },
  },

  home: {
    start: (onComplete: () => void) => {
      const showSidebar = () => {
        toast.info("Sidebar navigation", {
          description: "Use the sidebar to navigate and create folders",
          duration: 6000,
          action: {
            label: "Next",
            onClick: showNewDocument,
          },
        });
      };

      const showNewDocument = () => {
        toast.info("Create more documents", {
          description: "Click New Document anytime",
          duration: 6000,
          action: {
            label: "Next",
            onClick: showOrganize,
          },
        });
      };

      const showOrganize = () => {
        toast.info("Organize and share", {
          description: "Search, share, and manage your files easily",
          duration: 6000,
          action: {
            label: "Next",
            onClick: showComplete,
          },
        });
      };

      const showComplete = () => {
        toast.success("You are all set", {
          description: "You can replay this guide from Settings anytime",
          duration: 6000,
          action: {
            label: "Done",
            onClick: onComplete,
          },
        });
      };

      toast.success("Here is your home", {
        description: "See your new document in the list below",
        duration: 6000,
        action: {
          label: "Next",
          onClick: showSidebar,
        },
      });
    },
  },

  dismissAll: () => {
    toast.dismiss();
  },
};
