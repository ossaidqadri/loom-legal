import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "group toast !backdrop-blur-md !bg-background/80 dark:!bg-background/80 !border !shadow-lg",
          title: "!text-gray-900 dark:!text-gray-100 font-semibold",
          description: "!text-gray-700 dark:!text-gray-300 !opacity-100",
          actionButton: "!bg-primary !text-primary-foreground hover:!bg-primary/90 backdrop-blur-sm",
          cancelButton: "!bg-muted/50 !text-gray-900 dark:!text-gray-100 hover:!bg-muted/70 backdrop-blur-sm",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
