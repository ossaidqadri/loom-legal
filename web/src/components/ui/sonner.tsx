import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "glass-button-primitive !bg-background/80 dark:!bg-background/70 !border !shadow-lg",
          title: "!text-foreground font-semibold",
          description: "!text-muted-foreground !opacity-100",
          actionButton:
            "!bg-primary !text-primary-foreground hover:!bg-primary/90 backdrop-blur-sm",
          cancelButton:
            "!bg-muted/50 !text-foreground hover:!bg-muted/70 backdrop-blur-sm",
          error:
            "!bg-destructive/90 !text-destructive-foreground !border-destructive/70",
          success: "!bg-green-600/85 !text-white !border-green-700/70",
          warning: "!bg-yellow-500/85 !text-yellow-950 !border-yellow-600/70",
          info: "!bg-blue-600/85 !text-white !border-blue-700/70",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
