import { OnboardForm } from "@/components/auth/onboard-form";

export default function OnboardPage() {
  return (
    <div className="bg-muted flex min-h-svh flex-col items-center justify-center p-3 md:p-6">
      <div className="w-full max-w-sm md:max-w-4xl">
        <OnboardForm />
      </div>
    </div>
  );
}
