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
          error:
            "bg-destructive text-destructive-foreground border-destructive",
          success: "bg-green-600 text-white border-green-700",
          warning: "bg-yellow-500 text-yellow-950 border-yellow-600",
          info: "bg-blue-600 text-white border-blue-700",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
