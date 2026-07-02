import { WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="text-center">
        <WifiOff className="mx-auto h-16 w-16 text-muted-foreground" />
        <h1 className="mt-4 text-2xl font-semibold">You're offline</h1>
        <p className="mt-2 text-muted-foreground">
          Please check your internet connection
        </p>
        <p className="mt-4 text-sm text-muted-foreground">
          Your recent documents are still available while offline
        </p>
      </div>
    </div>
  );
}
