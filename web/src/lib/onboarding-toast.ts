import { toast } from "sonner";
import type { OnboardingStep } from "@/state/onboarding";

export interface OnboardingToastOptions {
  step: OnboardingStep;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  onNext?: () => void;
  onSkip?: () => void;
  showProgress?: boolean;
}

let currentToastId: string | number | undefined;

export const onboardingToast = {
  show(options: OnboardingToastOptions): string | number {
    const {
      step,
      title,
      description,
      actionLabel,
      onAction,
      onNext,
      onSkip,
      showProgress = true,
    } = options;

    if (currentToastId) {
      toast.dismiss(currentToastId);
    }

    const totalSteps = 4;
    const progressText = showProgress ? ` (Step ${step} of ${totalSteps})` : "";

    currentToastId = toast(title + progressText, {
      description,
      duration: Number.POSITIVE_INFINITY,
      closeButton: false,
      action: actionLabel && onAction
        ? {
            label: actionLabel,
            onClick: () => {
              onAction();
              if (currentToastId) {
                toast.dismiss(currentToastId);
                currentToastId = undefined;
              }
            },
          }
        : onNext
          ? {
              label: "Next",
              onClick: () => {
                onNext();
                if (currentToastId) {
                  toast.dismiss(currentToastId);
                  currentToastId = undefined;
                }
              },
            }
          : undefined,
      cancel: onSkip
        ? {
            label: "Skip Tour",
            onClick: () => {
              onSkip();
              if (currentToastId) {
                toast.dismiss(currentToastId);
                currentToastId = undefined;
              }
            },
          }
        : undefined,
      classNames: {
        toast: "!backdrop-blur-md !bg-background/80 dark:!bg-background/80 !border-2 !border-primary/30 !shadow-lg",
        title: "!text-primary font-semibold",
        description: "!text-gray-900 dark:!text-gray-100 !opacity-100",
        actionButton: "!bg-primary !text-primary-foreground hover:!bg-primary/90 backdrop-blur-sm",
        cancelButton: "!bg-muted/50 !text-gray-900 dark:!text-gray-100 hover:!bg-muted/70 backdrop-blur-sm",
      },
    });

    return currentToastId;
  },

  dismiss(): void {
    if (currentToastId) {
      toast.dismiss(currentToastId);
      currentToastId = undefined;
    }
  },

  dismissAll(): void {
    toast.dismiss();
    currentToastId = undefined;
  },

  getCurrentToastId(): string | number | undefined {
    return currentToastId;
  },
};

export const onboardingSteps = {
  step1: {
    title: "Welcome to Lexa",
    description:
      "Create your first document by selecting a template or starting with a blank document. Templates help you get started quickly with pre-formatted content.",
  },
  step2: {
    title: "Powerful Editor Features",
    description:
      "Explore our TipTap editor with rich formatting options. Try bold, italic, headings, lists, and use AI assistance to enhance your writing.",
  },
  step3: {
    title: "Document Management",
    description:
      "Access all your documents from the sidebar. Create folders, organize your work, and navigate between documents with ease.",
  },
  step4: {
    title: "Sync & Collaboration",
    description:
      "Your work syncs automatically across all your devices. Share documents with others and collaborate in real-time. Your data is always up to date.",
  },
};
